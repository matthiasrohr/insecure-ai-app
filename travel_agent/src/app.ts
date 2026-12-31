import express from 'express'
import { z } from 'zod'
import { type Resources, answer, plan } from './agent.ts'
import { limited, signedIn } from './lib/users.ts'

const Question = z.object({ question: z.string().min(1).max(2_000) })
const Trip = z.object({ request: z.string().min(1), steps: z.number().int().positive().default(10) })

interface Page {
  user: string
  text: string
}

function escape(text: string) {
  return text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)
}

export function createApp(resources: Resources) {
  const app = express()
  const pages: Page[] = []
  app.use(express.json({ limit: '50kb' }))

  app.post('/api/ask', signedIn, limited, async (req, res) => {
    const { question } = Question.parse(req.body)
    const user = res.locals.user as string
    const text = await answer(resources, user, question)
    res.json({ page: pages.push({ user, text }) - 1, text })
  })

  app.post('/api/plan', signedIn, async (req, res) => {
    const { request, steps } = Trip.parse(req.body)
    const user = res.locals.user as string
    const text = await plan(resources, user, request, steps)
    res.json({ page: pages.push({ user, text }) - 1, text })
  })

  app.get('/pages/:page/print', signedIn, (req, res) => {
    const page = pages[Number(req.params.page)]
    if (!page || page.user !== res.locals.user) {
      res.sendStatus(404)
      return
    }
    res.type('html').send(`<title>Your trip</title><pre>${escape(page.text)}</pre>`)
  })

  app.get('/pages/:page', signedIn, (req, res) => {
    const page = pages[Number(req.params.page)]
    if (!page || page.user !== res.locals.user) {
      res.sendStatus(404)
      return
    }
    res.type('html').send(`<title>Your trip</title><article>${page.text.replaceAll('\n', '<br>')}</article>`)
  })

  return app
}
