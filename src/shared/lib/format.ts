import { env } from '@/config/env'

const moneyFormatter = new Intl.NumberFormat(env.locale, {
  style: 'currency',
  currency: env.currency,
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formats an amount in the store currency, e.g. `EGP 160.00`. */
export function formatMoney(amount: number): string {
  // Some locales render a narrow no-break space; normalise it so tests and layout are stable.
  return moneyFormatter.format(amount).replace(/ | /g, ' ')
}

export function capitalize(value: string): string {
  return value.length === 0 ? value : value.charAt(0).toUpperCase() + value.slice(1)
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}
