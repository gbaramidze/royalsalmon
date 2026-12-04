import { Order } from '@/types';
import { sendOrderNotification, sendStaffOrderNotification } from '@/lib/telegram';
import { PosOrderResult, sendOrderToPos } from '@/lib/posOrders';
import { sendOrderSms } from '@/lib/orderSms';

export interface DispatchResult {
  /** The restaurant has the order: the POS took it, or staff were told in Telegram */
  accepted: boolean;
  pos: PosOrderResult;
  staffNotified: boolean;
  telegram: unknown;
  sms: boolean;
}

/**
 * Hand an order to the restaurant and confirm it to the customer:
 * POS (RestIQ), staff Telegram chat, customer Telegram and SMS.
 * Cash orders go here right away; card orders only once Flitt confirms the payment.
 * `saved`: the order is in the database, which counts as accepted when there is no POS key.
 */
export async function dispatchOrder(order: Order, opts: { saved: boolean; telegramUserId?: number }): Promise<DispatchResult> {
  // 1. POS: this is how the restaurant learns about the order
  const pos = await sendOrderToPos(order);

  // 2. Staff chat: every new order, and the fallback when the POS didn't take it
  let staffNotified = false;
  try {
    const staff = await sendStaffOrderNotification(order, pos);
    staffNotified = Boolean(staff?.ok);
    if (!staffNotified) console.error('Staff order notification failed:', staff);
  } catch (error) {
    console.error('Failed to send staff order notification:', error);
  }

  const accepted = pos.ok || staffNotified || (Boolean(pos.skipped) && opts.saved);
  if (!accepted) return { accepted, pos, staffNotified, telegram: null, sms: false };

  // 3. Customer confirmation in Telegram (best effort)
  let telegram: unknown = null;
  try {
    telegram = await sendOrderNotification(order, opts.telegramUserId);
  } catch (error) {
    console.error('Failed to send Telegram order notification:', error);
  }

  // 4. Customer confirmation by SMS (best effort, Georgian numbers only)
  const sms = await sendOrderSms('placed', order);

  return { accepted, pos, staffNotified, telegram, sms };
}
