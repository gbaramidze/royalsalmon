import { check, getSupabase } from '@/lib/supabase';
import { normalizePhone } from '@/lib/orders';
import { formatGeorgianPhone, sendSms } from '@/lib/sms';
import { CONTACTS } from '@/lib/legal';

export const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
export const TELEGRAM_BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || 'royalsalmon_bot';
// Staff group: new order alerts, complaints and guests' messages, answered by replying to them there.
// When unset, nothing is sent there
export const TELEGRAM_STAFF_CHAT_ID = process.env.TELEGRAM_STAFF_CHAT_ID || '';
// Public HTTPS origin of the site; Telegram only opens Mini App buttons over HTTPS
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://royalsalmon.ge').replace(/\/+$/, '');

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const SMS_RESEND_COOLDOWN_MS = 60 * 1000;
// The code is shown on the page only outside production, so it never bypasses the real check
const exposeCode = process.env.NODE_ENV !== 'production';
const LAST_UPDATE_ID_KEY = 'telegram_last_update_id';

interface OtpSession {
  phone: string;
  code: string;
  chat_id: number | null;
  created_at: string;
  verified: boolean;
  attempts: number;
}

export function cleanPhoneNumber(phone: string): string {
  return normalizePhone(phone);
}

const ageMs = (timestamp: string) => Date.now() - Date.parse(timestamp);

async function getOtpSession(phone: string): Promise<OtpSession | null> {
  return check(await getSupabase().from('otp_sessions').select('*').eq('phone', phone).maybeSingle(), 'load otp session');
}

/** Chat linked to a phone number or @username */
async function getContactChatId(contact: string): Promise<number | null> {
  const row = check(
    await getSupabase().from('telegram_contacts').select('chat_id').eq('contact', contact).maybeSingle(),
    'load telegram contact'
  );
  return row?.chat_id ?? null;
}

export async function linkContact(contact: string, chatId: number) {
  check(
    await getSupabase()
      .from('telegram_contacts')
      .upsert({ contact, chat_id: chatId, updated_at: new Date().toISOString() }),
    'save telegram contact'
  );
}

async function callTelegram(method: string, payload: object) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (error) {
    console.error(`Telegram ${method} error:`, error);
    return { ok: false, error: String(error) };
  }
}

/**
 * Send a message via Telegram Bot API
 */
export async function sendTelegramMessage(chatId: string | number, text: string, replyMarkup?: object, replyToMessageId?: number) {
  return await callTelegram('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    ...(replyToMessageId ? { reply_parameters: { message_id: replyToMessageId, allow_sending_without_reply: true } } : {})
  });
}

/** Repeat a message (text, photo, voice…) in another chat as the bot's own, without showing who wrote it */
async function copyTelegramMessage(toChatId: string | number, fromChatId: number, messageId: number) {
  return await callTelegram('copyMessage', { chat_id: toChatId, from_chat_id: fromChatId, message_id: messageId });
}

const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Inline button that opens the storefront as a Telegram Mini App */
export function orderWebAppKeyboard() {
  return {
    inline_keyboard: [[{ text: '🍣 Открыть меню и заказать', web_app: { url: SITE_URL } }]]
  };
}

let menuButtonReady = false;

/**
 * Put an "Order" Mini App button next to the bot's message field (for every chat).
 * Runs once per server process; safe to call often.
 * Production only, so a dev server with a temporary tunnel URL never repoints the live bot.
 */
export async function ensureBotMenuButton(): Promise<void> {
  if (menuButtonReady || !TELEGRAM_BOT_TOKEN || process.env.NODE_ENV !== 'production') return;
  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setChatMenuButton`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        menu_button: { type: 'web_app', text: '🍣 Заказать', web_app: { url: SITE_URL } }
      })
    });
    const data = await res.json();
    if (data?.ok) {
      menuButtonReady = true;
    } else {
      console.error('Telegram setChatMenuButton failed:', data);
    }
  } catch (error) {
    console.error('Telegram setChatMenuButton error:', error);
  }
}

/**
 * Send a photo via Telegram Bot API
 */
export async function sendTelegramPhoto(chatId: string | number, photo: Buffer, mimeType: string, caption?: string) {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`;
  try {
    const form = new FormData();
    form.append('chat_id', String(chatId));
    if (caption) form.append('caption', caption);
    form.append('photo', new Blob([new Uint8Array(photo)], { type: mimeType }), 'photo');
    const res = await fetch(url, { method: 'POST', body: form });
    return await res.json();
  } catch (error) {
    console.error('Telegram sendPhoto error:', error);
    return { ok: false, error: String(error) };
  }
}

/** Next.js bundles instrumentation and routes separately, so the state they share lives on globalThis */
interface BotState {
  polling: boolean;
  lastUpdateId: number;
  sync: Promise<unknown> | null;
  guests: Map<number, { windowStart: number; count: number; receivedAt: number; albumId?: string }>;
}
const botState = ((globalThis as { __royalSalmonBot?: BotState }).__royalSalmonBot ??=
  { polling: false, lastUpdateId: 0, sync: null, guests: new Map() });

// ---------------------------------------------------------------------------
// Guests' messages and staff answers
//
// Everything a guest writes to the bot, and every complaint from the site, goes to the staff group.
// Staff answer by replying to that message; the bot remembers in bot_state which guest it is about.
// ---------------------------------------------------------------------------

/** Who gets the answer: the chat that wrote to the bot, or the phone of the order for a complaint from the site */
interface GuestTarget {
  chatId?: number;
  phone?: string;
  orderNumber?: string;
}

const REPLY_HINT = '↩️ Ответьте на это сообщение — ответ увидит гость';
const COMPLAINT_TITLE = '⚠️ Жалоба по заказу';
const GUEST_CONTENT = ['text', 'photo', 'video', 'animation', 'voice', 'audio', 'video_note', 'document', 'sticker', 'location'];
// A longer text doesn't fit into one message together with the guest's name
const MAX_INLINE_TEXT = 3500;
// SMS are paid per ~70 Cyrillic letters, and the SMS service rejects long Georgian texts (404 at 540 letters)
const MAX_SMS_REPLY = 300;
// One guest must not use up the group's Telegram limit and hold back order alerts
const GUEST_WINDOW_MS = 10 * 60 * 1000;
const MAX_GUEST_MESSAGES = 15;
const RECEIVED_NOTE_EVERY_MS = 30 * 60 * 1000;

const guestTargetKey = (staffMessageId: number) => `guest_msg_${staffMessageId}`;

/** Remember whom a message in the staff group is about. Without it a reply is reported to staff as not sent. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function rememberGuest(sent: any, target: GuestTarget): Promise<void> {
  const messageId = sent?.result?.message_id;
  if (!messageId) return;
  try {
    check(await getSupabase().from('bot_state').upsert({ key: guestTargetKey(messageId), value: target }), 'save guest target');
  } catch (error) {
    console.error('Failed to remember the guest of a staff message:', error);
  }
}

/** Pass a guest's message on to the staff group */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function forwardGuestMessage(msg: any): Promise<void> {
  // Skips service messages and the phone shared from the Mini App
  if (!GUEST_CONTENT.some(kind => msg[kind])) return;

  const chatId: number = msg.chat.id;
  const now = Date.now();
  const guest = botState.guests.get(chatId) ?? { windowStart: now, count: 0, receivedAt: 0 };
  botState.guests.set(chatId, guest);
  if (now - guest.windowStart > GUEST_WINDOW_MS) {
    guest.windowStart = now;
    guest.count = 0;
  }
  guest.count += 1;
  if (guest.count > MAX_GUEST_MESSAGES) {
    if (guest.count === MAX_GUEST_MESSAGES + 1) {
      await sendTelegramMessage(chatId, `Слишком много сообщений подряд, следующие мы не увидим. Позвоните нам: ${CONTACTS.phone}`);
    }
    return;
  }

  const target: GuestTarget = { chatId };
  const inlineText = msg.text && msg.text.length <= MAX_INLINE_TEXT;
  let delivered = true;

  // Photos of one album arrive as separate messages: name the guest once
  if (!msg.media_group_id || msg.media_group_id !== guest.albumId) {
    const contacts: Array<{ contact: string }> =
      check(await getSupabase().from('telegram_contacts').select('contact').eq('chat_id', chatId), 'load guest contacts') ?? [];
    const phone = contacts.find(c => !c.contact.startsWith('@'))?.contact;
    const header = await sendTelegramMessage(
      TELEGRAM_STAFF_CHAT_ID,
      `💬 <b>Сообщение от гостя</b>\n` +
      `👤 ${escapeHtml([msg.chat.first_name, msg.chat.last_name].filter(Boolean).join(' ') || 'Без имени')}` +
      `${msg.chat.username ? ` (@${escapeHtml(msg.chat.username)})` : ''}\n` +
      (phone ? `📞 <code>${escapeHtml(phone)}</code> (указан гостем)\n` : '') +
      `\n${inlineText ? `${escapeHtml(msg.text)}\n\n` : ''}${REPLY_HINT}`
    );
    await rememberGuest(header, target);
    delivered = Boolean(header?.ok);
    guest.albumId = delivered ? msg.media_group_id : undefined;
  }
  if (delivered && !inlineText) {
    const copy = await copyTelegramMessage(TELEGRAM_STAFF_CHAT_ID, chatId, msg.message_id);
    await rememberGuest(copy, target);
    delivered = Boolean(copy?.ok);
  }

  if (!delivered) {
    console.error('A guest message did not reach the staff group');
    await sendTelegramMessage(chatId, `Не удалось передать сообщение. Пожалуйста, позвоните нам: ${CONTACTS.phone}`);
  } else if (now - guest.receivedAt > RECEIVED_NOTE_EVERY_MS) {
    guest.receivedAt = now;
    await sendTelegramMessage(chatId, `✅ Получили ваше сообщение, скоро ответим прямо здесь.\n\nСрочный вопрос? Позвоните: ${CONTACTS.phone}`);
  }
}

/** Send a staff answer to the guest; returns the line that tells staff what happened */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function deliverStaffReply(target: GuestTarget, msg: any): Promise<string> {
  const chatId = target.chatId ?? (target.phone ? await getContactChatId(cleanPhoneNumber(target.phone)) : null);
  if (chatId) {
    if (target.orderNumber) {
      await sendTelegramMessage(chatId, `👑 <b>Royal Salmon</b>\nОтвет на ваше обращение по заказу #${escapeHtml(target.orderNumber)}:`);
    }
    const copy = await copyTelegramMessage(chatId, msg.chat.id, msg.message_id);
    if (copy?.ok) return '✅ Отправлено гостю в Telegram';
  }
  if (!target.phone) return '❌ Гость не получил ответ: возможно, он заблокировал бота';

  // Complaints come from the order page, so without Telegram there is still the phone of the order
  const callGuest = `Позвоните гостю: <code>${escapeHtml(target.phone)}</code>`;
  const text = (msg.text || '').trim();
  if (!text) return `❌ Не отправлено: у гостя нет Telegram, а по СМС можно отправить только текст. Напишите ответ текстом. ${callGuest}`;
  if (text.length > MAX_SMS_REPLY) {
    return `❌ Не отправлено: у гостя нет Telegram, а для СМС текст слишком длинный. Напишите короче ${MAX_SMS_REPLY} символов.`;
  }
  if (!formatGeorgianPhone(target.phone)) return `❌ Не отправлено: у гостя нет Telegram, а СМС идут только на грузинские номера. ${callGuest}`;
  const sms = await sendSms(target.phone, `Royal Salmon, заказ #${target.orderNumber}: ${text}`);
  return sms.success ? '✅ Отправлено гостю по СМС' : `❌ СМС не отправилась. ${callGuest}`;
}

/** A reply in the staff group: pass it on if it answers a guest, stay quiet if staff talk among themselves */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleStaffReply(msg: any): Promise<void> {
  const original = msg.reply_to_message;
  let result: string;
  try {
    const row = check(
      await getSupabase().from('bot_state').select('value').eq('key', guestTargetKey(original.message_id)).maybeSingle(),
      'load guest target'
    );
    if (row?.value) {
      result = await deliverStaffReply(row.value as GuestTarget, msg);
    } else {
      const text: string = original.text || '';
      if (!original.from?.is_bot || !(text.includes(REPLY_HINT) || text.startsWith(COMPLAINT_TITLE))) return;
      result = '❌ Не отправлено: не знаю, какому гостю это обращение. Позвоните гостю';
    }
  } catch (error) {
    console.error('Failed to send a staff answer:', error);
    result = '❌ Не отправлено из-за сбоя. Попробуйте ответить ещё раз';
  }
  await sendTelegramMessage(msg.chat.id, result, undefined, msg.message_id);
}

/** Answer one message sent to the bot */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleBotUpdate(update: any): Promise<void> {
  const msg = update.message;
  if (!msg || !msg.chat) return;

  if (String(msg.chat.id) === TELEGRAM_STAFF_CHAT_ID && msg.reply_to_message) {
    await handleStaffReply(msg);
    return;
  }
  // The bot sees all messages of the staff group; only private chats are guests
  if (msg.chat.type !== 'private') return;

  const db = getSupabase();
  const chatId: number = msg.chat.id;
  const username: string | undefined = msg.chat.username;
  const firstName: string = msg.chat.first_name || 'Customer';
  const text = (msg.text || '').trim();

  // Record the chat
  const existing = check(
    await db.from('telegram_chats').select('chat_id').eq('chat_id', chatId).maybeSingle(),
    'load telegram chat'
  );
  const isNewChat = !existing;
  check(
    await db.from('telegram_chats').upsert({
      chat_id: chatId,
      username: username || null,
      first_name: firstName,
      updated_at: new Date().toISOString(),
    }),
    'save telegram chat'
  );

  if (username) {
    await linkContact(`@${username.toLowerCase()}`, chatId);
  }

  // Handle /start commands (/start, or /start rs_1234 from the link on the site)
  if (text.startsWith('/start')) {
    const startArg = text.split(/\s+/)[1] || '';

    const activeSessions: OtpSession[] = check(
      await db
        .from('otp_sessions')
        .select('*')
        .gte('created_at', new Date(Date.now() - OTP_TTL_MS).toISOString())
        .order('created_at', { ascending: false }),
      'load active otp sessions'
    ) ?? [];

    // Only the link with this session's own code opens it. Never guess by time:
    // that gave one customer's code, and later their orders, to another person
    const matches = activeSessions.filter(s => startArg === `rs_${s.code}`);
    const session = matches.length === 1 ? matches[0] : null;

    if (session) {
      check(
        await db.from('otp_sessions').update({ chat_id: chatId }).eq('phone', session.phone),
        'link otp session to chat'
      );
      await linkContact(session.phone, chatId);

      // Send OTP directly
      await sendTelegramMessage(chatId,
        `👑 <b>Royal Salmon</b>\n\n` +
        `Ваш код верификации: <b>${session.code}</b>\n\n` +
        `Введите его на сайте для завершения оформления заказа.`
      );
    } else {
      await sendTelegramMessage(chatId,
        `👑 <b>Royal Salmon Bot</b>\n\n` +
        (isNewChat
          ? `Здравствуйте, ${escapeHtml(firstName)}! Ваш Telegram успешно подключен.\n` +
            `Сюда будут приходить коды верификации и статус ваших заказов.\n\n`
          : `Здравствуйте, ${escapeHtml(firstName)}!\n\n`) +
        `Есть вопрос? Напишите его сюда — мы ответим.\n\n` +
        `Закажите прямо в Telegram — нажмите кнопку ниже 👇`,
        orderWebAppKeyboard()
      );
    }
  } else if (text.startsWith('/')) {
    await sendTelegramMessage(chatId, `🍣 <b>Меню Royal Salmon</b>\n\nОткройте меню и оформите заказ:`, orderWebAppKeyboard());
  } else {
    await forwardGuestMessage(msg);
  }
}

/** Read new messages (waiting up to `waitSeconds` for one) and answer them; false if Telegram or the database failed */
async function pullBotUpdates(waitSeconds: number): Promise<boolean> {
  try {
    const db = getSupabase();
    await ensureBotMenuButton();

    const state = check(
      await db.from('bot_state').select('value').eq('key', LAST_UPDATE_ID_KEY).maybeSingle(),
      'load bot state'
    );
    let lastUpdateId = Math.max(botState.lastUpdateId, typeof state?.value === 'number' ? state.value : 0);

    const offsetParam = lastUpdateId ? `&offset=${lastUpdateId + 1}` : '';
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?limit=100&timeout=${waitSeconds}${offsetParam}`;
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout((waitSeconds + 15) * 1000) });
    const data = await res.json();
    if (!data?.ok || !Array.isArray(data.result)) {
      console.error('Telegram getUpdates failed:', data?.description || res.status);
      return false;
    }
    if (data.result.length === 0) return true;

    for (const update of data.result) {
      if (typeof update.update_id === 'number') {
        lastUpdateId = Math.max(lastUpdateId, update.update_id);
        botState.lastUpdateId = lastUpdateId;
      }
      // One bad message must not block the rest or make the bot repeat its answers
      try {
        await handleBotUpdate(update);
      } catch (error) {
        console.error('Error handling bot update:', error);
      }
    }

    check(
      await db.from('bot_state').upsert({ key: LAST_UPDATE_ID_KEY, value: lastUpdateId }),
      'save bot state'
    );
    return true;
  } catch (error) {
    console.error('Error syncing bot updates:', error);
    return false;
  }
}

/** Read new bot messages now. Does nothing while the server reads them all the time (startBotPolling). */
export async function syncBotUpdates(): Promise<void> {
  if (botState.polling) return;
  // Parallel requests share one run, otherwise each would answer the same messages
  botState.sync ??= pullBotUpdates(0).finally(() => { botState.sync = null; });
  await botState.sync;
}

/** Answer the bot's messages as they arrive, for as long as the server runs (see src/instrumentation.ts) */
export function startBotPolling(): void {
  if (botState.polling || !TELEGRAM_BOT_TOKEN) return;
  botState.polling = true;
  void (async () => {
    for (;;) {
      const ok = await pullBotUpdates(25);
      if (!ok) await new Promise(resolve => setTimeout(resolve, 10_000));
    }
  })();
}

/**
 * Request OTP for a phone number
 */
export async function requestOtp(rawPhone: string, method: 'telegram' | 'sms' = 'telegram') {
  const phone = cleanPhoneNumber(rawPhone);
  if (!phone || phone.length < 5) {
    throw new Error('Укажите корректный номер телефона');
  }

  // First sync latest bot updates to register any new chats
  await syncBotUpdates();

  // Generate 4-digit code
  const code = String(Math.floor(1000 + Math.random() * 9000));

  const saveSession = async (chatId: number | null) =>
    check(
      await getSupabase().from('otp_sessions').upsert({
        phone,
        code,
        chat_id: chatId,
        created_at: new Date().toISOString(),
        verified: false,
        attempts: 0,
      }),
      'save otp session'
    );

  if (method === 'sms') {
    if (!formatGeorgianPhone(phone)) {
      throw new Error('СМС отправляется только на грузинские номера (+995 5XX XXX XXX)');
    }
    // Paid channel: one SMS per number per minute
    const previous = await getOtpSession(phone);
    if (previous && !previous.verified && ageMs(previous.created_at) < SMS_RESEND_COOLDOWN_MS) {
      throw new Error('Код уже отправлен. Повторный запрос возможен через минуту.');
    }

    const sms = await sendSms(phone, `Royal Salmon: код подтверждения ${code}`);
    if (!sms.success) {
      throw new Error('Не удалось отправить СМС. Попробуйте ещё раз или выберите Telegram.');
    }
    await saveSession(null);

    return {
      success: true,
      phone,
      ...(exposeCode ? { code } : {}),
      method: 'sms',
      message: `Код подтверждения отправлен по СМС на номер ${phone}`
    };
  }

  // Only the chat linked to this phone; anyone else gets the code by opening the link below
  const chatId = await getContactChatId(phone);
  await saveSession(chatId);

  let sentDirectly = false;
  if (chatId) {
    const tgRes = await sendTelegramMessage(chatId,
      `👑 <b>Royal Salmon</b>\n\n` +
      `Ваш код верификации для заказа: <b>${code}</b>\n\n` +
      `Номер телефона: ${phone}\n` +
      `Введите этот код на сайте Royal Salmon для подтверждения аккаунта.`
    );
    if (tgRes?.ok) {
      sentDirectly = true;
    }
  }

  const deepLink = `https://t.me/${TELEGRAM_BOT_USERNAME}?start=rs_${code}`;

  return {
    success: true,
    phone,
    ...(exposeCode ? { code } : {}), // dev hint only
    sentDirectly,
    method: 'telegram',
    botUsername: TELEGRAM_BOT_USERNAME,
    deepLink,
    message: sentDirectly
      ? 'Код отправлен в ваш Telegram!'
      : 'Откройте бота @' + TELEGRAM_BOT_USERNAME + ' для получения кода'
  };
}

/**
 * Verify OTP for a phone number
 */
export async function verifyOtp(rawPhone: string, codeToVerify: string) {
  const phone = cleanPhoneNumber(rawPhone);
  const inputCode = codeToVerify.trim();
  const db = getSupabase();

  const session = await getOtpSession(phone);
  if (!session) {
    return {
      success: false,
      error: 'Код не был запрошен. Нажмите «Запросить код»'
    };
  }

  if (ageMs(session.created_at) > OTP_TTL_MS) {
    return {
      success: false,
      error: 'Срок действия кода истек. Запросите новый код.'
    };
  }

  if (session.attempts >= MAX_OTP_ATTEMPTS) {
    return {
      success: false,
      error: 'Слишком много неверных попыток. Запросите новый код.'
    };
  }

  // 7777 is a test code for development only
  const isTestCode = inputCode === '7777' && process.env.NODE_ENV !== 'production';

  if (session.code === inputCode || isTestCode) {
    check(await db.from('otp_sessions').update({ verified: true }).eq('phone', phone), 'verify otp session');

    // Send confirmation in telegram if chatId is known
    if (session.chat_id) {
      await sendTelegramMessage(session.chat_id,
        `✅ <b>Royal Salmon</b>: Номер ${phone} успешно верифицирован!\nСпасибо за заказ!`
      );
    }

    return {
      success: true,
      verified: true,
      message: 'Номер успешно подтвержден!'
    };
  }

  check(
    await db.from('otp_sessions').update({ attempts: session.attempts + 1 }).eq('phone', phone),
    'count otp attempt'
  );

  return {
    success: false,
    error: 'Неверный проверочный код. Проверьте Telegram и попробуйте снова.'
  };
}

/**
 * Check verification status
 */
export async function checkOtpStatus(rawPhone: string) {
  const session = await getOtpSession(cleanPhoneNumber(rawPhone));

  return {
    verified: Boolean(session?.verified),
    hasActiveSession: Boolean(session && ageMs(session.created_at) < OTP_TTL_MS),
    sentDirectly: Boolean(session?.chat_id)
  };
}

export interface OrderNotificationData {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryType: 'delivery' | 'pickup';
  address: string;
  coordinates?: { lat: number; lng: number };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    modifiersDescription?: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string;
}

/**
 * Send order confirmation notification to user's Telegram chat
 */
export async function sendOrderNotification(order: OrderNotificationData, knownChatId?: number) {
  const phone = cleanPhoneNumber(order.customerPhone);

  // Chat of the Mini App user who placed the order, else the chat linked to this phone. Without either
  // nothing is sent: the message has the customer's name, phone and address, so never guess the chat
  const chatId = knownChatId ?? (await getContactChatId(phone));

  if (!chatId) {
    return { ok: false, error: 'Chat ID not found' };
  }

  const itemsList = order.items
    .map(it => `• <b>${it.name}</b> x${it.quantity} — ${(it.price * it.quantity).toFixed(2)} GEL${it.modifiersDescription ? ` (соус: ${it.modifiersDescription})` : ''}`)
    .join('\n');

  const mapsLink = order.coordinates 
    ? `\n📍 <b>Точка на карте:</b> <a href="https://maps.google.com/?q=${order.coordinates.lat},${order.coordinates.lng}">Открыть в Google Maps</a>`
    : '';

  const deliveryText = order.deliveryType === 'delivery' 
    ? `🚕 <b>Доставка Яндекс Такси:</b> ${order.address}${mapsLink}` 
    : `🛍️ <b>Самовывоз:</b> ${order.address}`;

  const paymentMethodLabel =
    order.paymentStatus === 'paid' ? 'Картой онлайн' : order.paymentMethod === 'cash' ? 'Наличные' : 'Картой при получении';

  const text = 
    `👑 <b>Royal Salmon — Заказ успешно оформлен!</b>\n\n` +
    `Номер заказа: <b>#${order.orderNumber}</b>\n` +
    `Клиент: <b>${order.customerName}</b>\n` +
    `Телефон: <code>${order.customerPhone}</code>\n\n` +
    `🍣 <b>Состав заказа:</b>\n${itemsList}\n\n` +
    `💰 <b>Сумма блюд:</b> ${order.subtotal.toFixed(2)} GEL\n` +
    (order.deliveryType === 'delivery'
      ? (order.deliveryFee > 0 ? `📦 <b>Доставка:</b> ${order.deliveryFee.toFixed(2)} GEL\n` : `📦 <b>Доставка:</b> Бесплатно\n`)
      : '') +
    `🧾 <b>${order.paymentStatus === 'paid' ? 'ИТОГО (оплачено)' : 'ИТОГО К ОПЛАТЕ'}:</b> <b>${order.total.toFixed(2)} GEL</b>\n\n` +
    `${deliveryText}\n` +
    `💳 <b>Способ оплаты:</b> ${paymentMethodLabel} (${order.paymentStatus === 'paid' ? 'Оплачено ✅' : 'Ожидает оплаты ⏳'})\n` +
    (order.notes ? `📝 <b>Комментарий:</b> ${order.notes}\n\n` : `\n`) +
    `⏱ <i>Примерное время готовности/доставки: 35–50 минут.</i>\n` +
    `Спасибо за заказ в Royal Salmon! Приятного аппетита! 🥢🍣`;

  // Both buttons open the tracking page as a Telegram Mini App
  const trackingUrl = `${SITE_URL}/tracking/${encodeURIComponent(order.id)}`;
  const replyMarkup = {
    inline_keyboard: [
      [{ text: '📍 ГДЕ МОЙ ЗАКАЗ', web_app: { url: trackingUrl } }],
      [{ text: '✏️ ИЗМЕНИТЬ ЗАКАЗ', web_app: { url: `${trackingUrl}?edit=1` } }]
    ]
  };

  return await sendTelegramMessage(chatId, text, replyMarkup);
}

/**
 * New order alert for the staff chat (TELEGRAM_STAFF_CHAT_ID).
 * Also the fallback when the POS didn't take the order, so staff can enter it by hand.
 */
export async function sendStaffOrderNotification(
  order: OrderNotificationData,
  pos: { ok: boolean; skipped?: boolean; error?: string }
) {
  if (!TELEGRAM_STAFF_CHAT_ID) return { ok: false, error: 'TELEGRAM_STAFF_CHAT_ID is not set' };

  const itemsList = order.items
    .map(it => `• ${escapeHtml(it.name)} × ${it.quantity} — ${(it.price * it.quantity).toFixed(2)} GEL`)
    .join('\n');

  const posLine = pos.ok
    ? '✅ Передан в POS — подтвердите в «Онлайн заказы»'
    : `⚠️ <b>НЕ попал в POS</b>${pos.error ? ` (${escapeHtml(pos.error)})` : ''} — внесите заказ вручную`;

  const text =
    `🛎 <b>Новый заказ #${escapeHtml(order.orderNumber)}</b>\n` +
    `${order.deliveryType === 'delivery' ? `🛵 Доставка: ${escapeHtml(order.address)}${order.coordinates ? `\n📍 <a href="https://maps.google.com/?q=${Number(order.coordinates.lat)},${Number(order.coordinates.lng)}">Точка на карте</a>` : ''}` : '🛍 Самовывоз'}\n\n` +
    `👤 ${escapeHtml(order.customerName)}\n` +
    `📞 <code>${escapeHtml(order.customerPhone)}</code>\n\n` +
    `${itemsList}\n\n` +
    (order.deliveryFee > 0 ? `Доставка: ${order.deliveryFee.toFixed(2)} GEL\n` : '') +
    `<b>Итого: ${order.total.toFixed(2)} GEL</b>\n` +
    (order.paymentStatus === 'paid'
      ? `💳 <b>ОПЛАЧЕНО ОНЛАЙН ✅</b> — деньги не брать\n`
      : `💳 ${order.paymentMethod === 'cash' ? 'Наличные' : 'Картой'} при получении\n`) +
    (order.notes ? `\n📝 ${escapeHtml(order.notes)}\n` : '') +
    `\n${posLine}`;

  return await sendTelegramMessage(TELEGRAM_STAFF_CHAT_ID, text);
}

/** Complaint from the order page, for the staff group. Staff answer the guest by replying to it. */
export async function sendStaffComplaint(
  order: { orderNumber: string; customerName: string; customerPhone: string },
  complaint: { items: string[]; description: string },
  photos: Array<{ content: Buffer; type: string }>
) {
  if (!TELEGRAM_STAFF_CHAT_ID) return;
  const target: GuestTarget = { phone: order.customerPhone, orderNumber: order.orderNumber };

  const sent = await sendTelegramMessage(
    TELEGRAM_STAFF_CHAT_ID,
    `<b>${COMPLAINT_TITLE} #${escapeHtml(order.orderNumber)}</b>\n\n` +
    `Клиент: <b>${escapeHtml(order.customerName)}</b>\n` +
    `Телефон: <code>${escapeHtml(order.customerPhone)}</code>\n` +
    (complaint.items.length ? `Позиции:\n${complaint.items.map(n => `• ${escapeHtml(n)}`).join('\n')}\n` : '') +
    `\n📝 ${escapeHtml(complaint.description)}` +
    (photos.length ? `\n\n📷 Фото: ${photos.length}` : '') +
    `\n\n${REPLY_HINT}`
  );
  await rememberGuest(sent, target);
  for (const photo of photos) {
    await rememberGuest(
      await sendTelegramPhoto(TELEGRAM_STAFF_CHAT_ID, photo.content, photo.type, `Заказ #${order.orderNumber}`),
      target
    );
  }
}
