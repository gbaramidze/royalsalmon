import { NextResponse } from 'next/server';
import { getOrder, markOrderPaymentPending } from '@/lib/orders';
import { createFlittPayment, onlinePaymentsConfigured } from '@/lib/payments/flitt';
import { HOLIDAY_CLOSED_MESSAGE, isClosedForHolidays } from '@/lib/holidays';
import type { Language } from '@/types';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

const ORDER_LIFETIME_MS = 6 * 60 * 60 * 1000;

/**
 * A new Flitt checkout link for an unpaid card order (the first link expired, or the card was declined).
 * Anyone with the tracking link may pay, so this only ever charges the stored total.
 */
export async function POST(req: Request, { params }: RouteContext) {
  if (!onlinePaymentsConfigured()) {
    return NextResponse.json({ success: false, error: 'Оплата картой сейчас недоступна' }, { status: 503 });
  }

  const { lang } = await req.json().catch(() => ({}));
  const language: Language = lang === 'ka' || lang === 'en' ? lang : 'ru';
  // Paying sends the order to the kitchen, so it waits for the days off to end too
  if (isClosedForHolidays()) {
    return NextResponse.json({ success: false, closed: true, error: HOLIDAY_CLOSED_MESSAGE[language] }, { status: 409 });
  }

  const { id } = await params;
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });

  if (order.paymentMethod !== 'card_online' || order.paymentStatus === 'paid' || order.status === 'cancelled') {
    return NextResponse.json({ success: false, error: 'Этот заказ не ожидает оплаты' }, { status: 409 });
  }
  if (Date.now() - Date.parse(order.createdAt) > ORDER_LIFETIME_MS) {
    return NextResponse.json({ success: false, error: 'Заказ устарел — оформите новый на сайте' }, { status: 409 });
  }

  try {
    const payment = await createFlittPayment({
      orderId: order.id,
      orderNumber: order.orderNumber,
      amountGEL: order.total,
      language,
    });
    await markOrderPaymentPending(order.id);
    return NextResponse.json({ success: true, paymentUrl: payment.url });
  } catch (error) {
    console.error('Flitt payment link failed:', error);
    return NextResponse.json({ success: false, error: 'Не удалось открыть оплату. Попробуйте ещё раз.' }, { status: 502 });
  }
}
