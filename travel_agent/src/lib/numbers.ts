const RATES = { EUR: 1, NOK: 11.6, USD: 1.09 } as const

export type Currency = keyof typeof RATES
export const CURRENCIES = Object.keys(RATES) as [Currency, ...Currency[]]

export function convert(amount: number, from: Currency, to: Currency) {
  return Math.round((amount / RATES[from]) * RATES[to] * 100) / 100
}

export function calculate(formula: string) {
  return new Function(`return (${formula})`)()
}
