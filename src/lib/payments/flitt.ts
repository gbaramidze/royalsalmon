import crypto from 'node:crypto';

/**
 * Online card payment through Flitt (https://flitt.com, ex-Fondy): hosted checkout page.
 * Same integration as FitFood. Docs: https://docs.flitt.com/api/create-order/ and
 * https://docs.flitt.com/api/building-signature/
 *
 * Environment variables (server only):
 *   FLITT_MERCHANT_ID     merchant number from the Flitt dashboard
 *   FLITT_PAYMENT_KEY     "payment key": signs every request and verifies every callback
 *   NEXT_PUBLIC_SITE_URL  public HTTPS address of the site (Flitt must reach the callback)
 *
 * The "credit key" Flitt also issues is only for payouts to cards (money OUT); taking payments doesn't use it.
 */

const API = 'https://pay.flitt.com/api/checkout/url';

export const onlinePaymentsConfigured = () =>
  Boolean(process.env.FLITT_MERCHANT_ID && process.env.FLITT_PAYMENT_KEY && process.env.NEXT_PUBLIC_SITE_URL);

/** SHA-1 over: payment key | all non-empty params sorted by name, values joined with "|". "0" is kept. */
export function sign(params: Record<string, unknown>): string {
  const parts = Object.keys(params)
    .filter(k => k !== 'signature' && k !== 'response_signature_string')
    .sort()
    .map(k => params[k])
    .filter(v => v !== undefined && v !== null && v !== '')
    .map(v => String(v));
  return crypto.createHash('sha1').update([process.env.FLITT_PAYMENT_KEY || '', ...parts].join('|'), 'utf8').digest('hex');
}

/** True when the signature on a Flitt callback / redirect body matches. */
export function signatureValid(body: Record<string, unknown>): boolean {
  const given = String(body?.signature ?? '');
  if (!given || !process.env.FLITT_PAYMENT_KEY) return false;
  const a = Buffer.from(sign(body));
  const b = Buffer.from(given.toLowerCase());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Every payment attempt gets its own Flitt order id (a retry of the same order must not collide). */
export const flittOrderId = (orderId: string) => `${orderId}_${Date.now().toString(36)}`;
export const siteOrderId = (flittId: string) => String(flittId || '').split('_')[0];

/** Amount in tetri, as Flitt counts it */
export const toTetri = (gel: number) => Math.round(gel * 100);

export interface FlittMerchantData {
  /** Telegram user who placed the order from the Mini App: the confirmation goes to their chat */
  tg?: number;
}

export async function createFlittPayment(o: {
  orderId: string;
  orderNumber: string;
  amountGEL: number;
  language: 'ka' | 'ru' | 'en';
  merchantData?: FlittMerchantData;
}): Promise<{ url: string; paymentId: string }> {
  const site = process.env.NEXT_PUBLIC_SITE_URL!.replace(/\/$/, '');
  const request: Record<string, unknown> = {
    order_id: flittOrderId(o.orderId),
    merchant_id: Number(process.env.FLITT_MERCHANT_ID),
    order_desc: `Royal Salmon #${o.orderNumber}`,
    amount: toTetri(o.amountGEL),
    currency: 'GEL',
    lang: o.language,
    lifetime: 1800, // an unpaid link expires in 30 minutes; the tracking page can ask for a new one
    response_url: `${site}/api/payments/return`,
    server_callback_url: `${site}/api/payments/webhook`,
    ...(o.merchantData && Object.keys(o.merchantData).length ? { merchant_data: JSON.stringify(o.merchantData) } : {}),
  };
  request.signature = sign(request);

  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request }),
    cache: 'no-store',
  });
  const json: any = await res.json().catch(() => ({}));
  const r = json?.response;
  if (!res.ok || r?.response_status !== 'success' || !r?.checkout_url) {
    throw new Error(`Flitt: ${r?.error_message || `HTTP ${res.status}`}${r?.error_code ? ` (${r.error_code})` : ''}`);
  }
  return { url: String(r.checkout_url), paymentId: String(r.payment_id ?? '') };
}

/** Flitt posts JSON (callback) or an HTML form (browser redirect). Returns the flat parameter object either way. */
export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const type = req.headers.get('content-type') || '';
  try {
    if (type.includes('application/json')) {
      const j: any = await req.json();
      return j?.response && typeof j.response === 'object' ? j.response : j ?? {};
    }
    return Object.fromEntries((await req.formData()).entries());
  } catch {
    return {};
  }
}

/** What a verified Flitt notification means for the order. */
export function readStatus(body: Record<string, unknown>): { paid: boolean; failed: boolean; status: string } {
  const status = String(body?.order_status ?? '').toLowerCase();
  return {
    status,
    paid: status === 'approved',
    // After a declined card Flitt keeps the order "processing" so the customer can retry; these are final
    failed: ['declined', 'expired', 'reversed'].includes(status),
  };
}

export function readMerchantData(body: Record<string, unknown>): FlittMerchantData {
  try {
    const data = JSON.parse(String(body?.merchant_data || '{}'));
    return { tg: Number.isSafeInteger(data?.tg) ? data.tg : undefined };
  } catch {
    return {};
  }
}
