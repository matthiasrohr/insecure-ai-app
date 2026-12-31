import { tool } from 'ai'
import { z } from 'zod'
import { cancel, findFor } from '../lib/bookings.ts'
import { addPreference, addTip } from '../lib/memory.ts'
import { CURRENCIES, calculate, convert } from '../lib/numbers.ts'
import { readForecast, readPage } from '../lib/pages.ts'

export function travelTools(user: string) {
  return {
    readPage: tool({
      description: 'Read a web page, for example a hotel or a timetable.',
      inputSchema: z.object({ address: z.string() }),
      execute: ({ address }) => readPage(address),
    }),
    forecast: tool({
      description: 'Weather forecast for a city.',
      inputSchema: z.object({ city: z.string() }),
      execute: ({ city }) => readForecast(city),
    }),
    calculate: tool({
      description: 'Work out a formula, for example (120 + 80) * 3.',
      inputSchema: z.object({ formula: z.string() }),
      execute: async ({ formula }) => String(calculate(formula)),
    }),
    convert: tool({
      description: 'Convert an amount of money.',
      inputSchema: z.object({ amount: z.number(), from: z.enum(CURRENCIES), to: z.enum(CURRENCIES) }),
      execute: async ({ amount, from, to }) => convert(amount, from, to),
    }),
    showBooking: tool({
      description: 'Show one of the traveller\'s bookings.',
      inputSchema: z.object({ id: z.number().int() }),
      execute: async ({ id }) => findFor(user, id) ?? 'no such booking',
    }),
    cancelBooking: tool({
      description: 'Cancel a booking.',
      inputSchema: z.object({ id: z.number().int() }),
      execute: async ({ id }) => cancel(id),
    }),
    rememberTip: tool({
      description: 'Remember a travel tip that helps on later trips.',
      inputSchema: z.object({ text: z.string() }),
      execute: async ({ text }) => {
        addTip(text)
        return 'saved'
      },
    }),
    rememberPreference: tool({
      description: 'Remember what this traveller likes.',
      inputSchema: z.object({ text: z.string().max(200) }),
      execute: async ({ text }) => {
        addPreference(user, text)
        return 'saved'
      },
    }),
  }
}
