/**
 * Shop-wide ordering rules and promotions (shared by the storefront, server routes and the bot).
 */

/**
 * Delivery (by Yandex Taxi, called by staff). Paid online by card only, so without the Flitt keys
 * the site offers pickup only. Set to false to pause delivery.
 */
export const DELIVERY_ENABLED = true;

/**
 * Online card payment (Flitt) for everyone. While false it works only on site links with ?test=card,
 * so the payment flow can be tested on the live site. Set to true to launch it for all customers.
 */
export const CARD_PAYMENT_PUBLIC = true;

/** Flat delivery fee (GEL), whatever the order total */
export const DELIVERY_FEE = 5;

/** One free roll from this subtotal (GEL); the restaurant picks which roll. Sets and the delivery fee don't count toward it. */
export const GIFT_ROLL_FROM = 100;

/** The "Sets" menu category (matched by its slug/name, in any language) */
export function isSetCategory(categorySlug: string): boolean {
  return /^sets?$|сет|სეტ/i.test(categorySlug.trim());
}

/** Fallback when the item's category is unknown: set dishes are named "... Set" */
export function isSetName(name: string): boolean {
  return /\bsets?\b|сет|სეტ/i.test(name);
}

/** Birthday discount: percent off, given by staff on pickup against an ID */
export const BIRTHDAY_DISCOUNT_PERCENT = 10;
/** The discount works on the birthday and this many days after it */
export const BIRTHDAY_DAYS_AFTER = 3;

/**
 * "Sauces and extras" (chopsticks, wasabi, soy sauce, sauces): not included in the dish price,
 * so they're offered in the cart too, not only in their own section at the end of the catalog.
 */
export function isExtrasCategory(category: { slug: string; name: { ru: string; en: string } }): boolean {
  return /sauce|extra|соус|добав/i.test(`${category.slug} ${category.name.en} ${category.name.ru}`);
}

export function getDeliveryFee(deliveryType: 'delivery' | 'pickup', subtotal: number): number {
  if (deliveryType !== 'delivery' || subtotal <= 0) return 0;
  return DELIVERY_FEE;
}
