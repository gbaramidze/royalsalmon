import { NextResponse } from 'next/server';
import { getOrder, markOrderPaid, markOrderPaymentFailed } from '@/lib/orders';
import { dispatchOrder } from '@/lib/orderDispatch';
import {
  onlinePaymentsConfigured,
  readBody,
  readMerchantData,
  readStatus,
  signatureValid,
  siteOrderId,
  toTetri,
} from '@/lib/payments/flitt';
import { sendTelegramMessage, TELEGRAM_STAFF_CHAT_ID } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

const staffAlert = (text: string) =>
  TELEGRAM_STAFF_CHAT_ID ? sendTelegramMessage(TELEGRAM_STAFF_CHAT_ID, text).catch(() => null) : null;

/**
 * Flitt calls this when a card payment finishes (server_callback_url).
 * Nothing is trusted until the SHA-1 signature (made with our payment key) checks out, and the merchant,
 * currency and amount must match the stored order. Only then does the order go to the kitchen.
 */
export async function POST(req: Request) {
  if (!onlinePaymentsConfigured()) return NextResponse.json({ error: 'not_configured' }, { status: 503 });

  const body = await readBody(req);
  if (!signatureValid(body) || String(body.merchant_id) !== String(process.env.FLITT_MERCHANT_ID)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const orderId = siteOrderId(String(body.order_id || ''));
  const order = orderId ? await getOrder(orderId) : null;
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 });

  const { paid, failed, status } = readStatus(body);
  const amountOk = Number(body.amount) === toTetri(order.total) && String(body.currency) === 'GEL';
  console.log(`Flitt callback for #${order.orderNumber}: ${status}, amount ${body.amount} (${amountOk ? 'ok' : 'MISMATCH'}), payment ${body.payment_id}`);

  if (paid && !amountOk) {
    // Money was taken but not the sum we expect: leave the order for a human
    await staffAlert(
      `⚠️ Flitt: сумма оплаты не совпала с заказом #${order.orderNumber} ` +
        `(получено ${Number(body.amount) / 100} ${body.currency}, ожидалось ${order.total} GEL, payment_id ${body.payment_id}). ` +
        `Заказ НЕ передан на кухню — проверьте вручную.`
    );
    return NextResponse.json({ ok: true });
  }

  if (paid) {
    // Only the callback that actually flips the status sends the order on (Flitt may repeat callbacks)
    const paidOrder = await markOrderPaid(order.id);
    if (paidOrder) {
      const result = await dispatchOrder(paidOrder, { saved: true, telegramUserId: readMerchantData(body).tg });
      if (!result.accepted) {
        await staffAlert(
          `🚨 Оплаченный онлайн заказ #${order.orderNumber} (${order.total} GEL) не удалось передать в ресторан. ` +
            `Внесите вручную и свяжитесь с клиентом: ${order.customerPhone}`
        );
      }
    }
  } else if (failed) {
    await markOrderPaymentFailed(order.id);
  }

  return NextResponse.json({ ok: true });
}
