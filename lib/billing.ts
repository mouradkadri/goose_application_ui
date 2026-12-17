/**
 * Pro can be bought only once Stripe is set up on the backend (STRIPE_SECRET_KEY,
 * STRIPE_PRO_PRICE_ID, STRIPE_WEBHOOK_SECRET). Until then NEXT_PUBLIC_BILLING_ENABLED stays
 * unset and every "Start Pro" button offers the waitlist instead of a checkout that would fail.
 */
export const BILLING_ENABLED = process.env.NEXT_PUBLIC_BILLING_ENABLED === "1"

export const PRO_WAITLIST_MAILTO =
  "mailto:hello@goosejobs.app?subject=GooseJobs%20Pro%20waitlist&body=Hi%2C%20I%27d%20like%20to%20join%20the%20Pro%20waitlist."
