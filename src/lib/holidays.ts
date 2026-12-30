import type { Language } from '@/types';

/** New Year days off, January 1 and 2 in Batumi time (UTC+4): the site takes no orders between these moments */
const CLOSED_FROM = Date.parse('2027-01-01T00:00:00+04:00');
export const CLOSED_UNTIL = Date.parse('2027-01-03T00:00:00+04:00');

export function isClosedForHolidays(): boolean {
  const now = Date.now();
  return now >= CLOSED_FROM && now < CLOSED_UNTIL;
}

export const HOLIDAY_CLOSED_MESSAGE: Record<Language, string> = {
  ru: '1 и 2 января ресторан не работает, поэтому заказы не принимаем. Снова принимаем заказы с 3 января.',
  ka: '1 და 2 იანვარს რესტორანი დაკეტილია და შეკვეთებს არ ვიღებთ. შეკვეთების მიღება 3 იანვრიდან განახლდება.',
  en: "We're closed on January 1 and 2, so we can't take orders. Orders open again on January 3.",
};
