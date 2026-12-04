import { NextRequest, NextResponse } from 'next/server';
import { readBody, readStatus, signatureValid, siteOrderId } from '@/lib/payments/flitt';

export const dynamic = 'force-dynamic';

/**
 * Flitt sends the customer's browser back here (response_url) with a POST. We only choose where to send them:
 * the order itself is marked paid by the signed server callback in ../webhook, never from here.
 */
const siteOrigin = (req: NextRequest) => (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/$/, '');

export async function POST(req: NextRequest) {
  const body = await readBody(req);
  const orderId = siteOrderId(String(body.order_id || ''));
  if (!orderId || !signatureValid(body)) return NextResponse.redirect(new URL('/', siteOrigin(req)), 303);

  const { paid } = readStatus(body);
  const target = `/tracking/${encodeURIComponent(orderId)}?payment=${paid ? 'success' : 'failed'}`;
  return NextResponse.redirect(new URL(target, siteOrigin(req)), 303);
}

export async function GET(req: NextRequest) {
  return NextResponse.redirect(new URL('/', siteOrigin(req)), 303);
}
