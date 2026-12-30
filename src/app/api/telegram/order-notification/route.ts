import { NextResponse } from 'next/server';
import { saveOrder } from '@/lib/orders';
import { HOLIDAY_CLOSED_MESSAGE, isClosedForHolidays } from '@/lib/holidays';
import { CARD_PAYMENT_PUBLIC, DELIVERY_ENABLED } from '@/lib/promos';
import { normalizeOrder, OrderValidationError } from '@/lib/posOrders';
import { Order } from '@/types';
import { getWebAppUser } from '@/lib/telegramWebApp';
import { dispatchOrder } from '@/lib/orderDispatch';
import { createFlittPayment, onlinePaymentsConfigured } from '@/lib/payments/flitt';

export const dynamic = 'force-dynamic';

const LANGS = ['ka', 'ru', 'en'] as const;

/**
 * Place a site order: re-price it, then
 *  - cash: send it to the restaurant POS (RestIQ), keep it for the tracking page and confirm it to the customer;
 *  - card: keep it as "awaiting payment" and return the Flitt checkout link. The restaurant gets it
 *    only when Flitt confirms the payment (/api/payments/webhook).
 */
export async function POST(req: Request) {
  try {
    const orderData = await req.json();

    if (!orderData?.id || !orderData?.orderNumber || !orderData?.customerPhone || !Array.isArray(orderData?.items)) {
      return NextResponse.json({
        success: false,
        error: 'Order data is missing required fields'
      }, { status: 400 });
    }

    if (isClosedForHolidays()) {
      const closedLang = LANGS.find(l => l === orderData.lang) ?? 'ru';
      return NextResponse.json({ success: false, closed: true, error: HOLIDAY_CLOSED_MESSAGE[closedLang] }, { status: 409 });
    }

    if (!DELIVERY_ENABLED && orderData.deliveryType === 'delivery') {
      return NextResponse.json({
        success: false,
        error: 'Доставка временно недоступна, доступен только самовывоз'
      }, { status: 400 });
    }

    // Placed from the bot's Mini App: Telegram-signed user, confirmation goes straight to their chat
    const { telegramInitData, lang, testCard, ...orderFields } = orderData;
    const telegramUser = typeof telegramInitData === 'string' ? getWebAppUser(telegramInitData) : null;
    const language = LANGS.includes(lang) ? (lang as (typeof LANGS)[number]) : 'ru';

    const paymentMethod: Order['paymentMethod'] = orderFields.paymentMethod === 'card_online' ? 'card_online' : 'cash';
    // Delivery is prepaid: the order and the delivery fee are charged together online
    if (orderData.deliveryType === 'delivery' && paymentMethod !== 'card_online') {
      return NextResponse.json({
        success: false,
        error: 'Доставка оплачивается только картой онлайн. Обновите страницу и выберите оплату картой.'
      }, { status: 400 });
    }
    // Before the launch only test links (?test=card) may pay by card
    if (paymentMethod === 'card_online' && (!onlinePaymentsConfigured() || (!CARD_PAYMENT_PUBLIC && testCard !== true))) {
      return NextResponse.json({
        success: false,
        error: 'Оплата картой онлайн сейчас недоступна. Выберите оплату при получении.'
      }, { status: 400 });
    }

    const order: Order = { ...(await normalizeOrder({ ...orderFields, paymentMethod })), status: 'new' };
    if (telegramUser) {
      const tgLine = `Telegram: ${telegramUser.username ? '@' + telegramUser.username : 'id ' + telegramUser.id}`;
      order.notes = order.notes ? `${order.notes}\n${tgLine}` : tgLine;
    }

    if (paymentMethod === 'card_online') {
      // The webhook needs the stored order to check the amount, so a failed save stops here
      await saveOrder(order);
      const payment = await createFlittPayment({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amountGEL: order.total,
        language,
        merchantData: telegramUser ? { tg: telegramUser.id } : undefined,
      });
      return NextResponse.json({ success: true, order, paymentUrl: payment.url });
    }

    // Order store for the tracking page (a failure here must not lose the POS order)
    let saved = false;
    try {
      await saveOrder(order);
      saved = true;
    } catch (error) {
      console.error('Failed to save order:', error);
    }

    const result = await dispatchOrder(order, { saved, telegramUserId: telegramUser?.id });
    if (!result.accepted) {
      return NextResponse.json({
        success: false,
        error: 'Не удалось передать заказ в ресторан. Попробуйте ещё раз или позвоните нам.',
        pos: result.pos
      }, { status: 502 });
    }

    return NextResponse.json({ success: true, order, saved, ...result });
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    console.error('Error placing order:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
