import type { NextFunction, Request, Response } from 'express'

const tokens = new Map<string, string>()
for (const user of ['anna', 'ben']) {
  const token = process.env[`TRAVEL_TOKEN_${user.toUpperCase()}`]
  if (token) tokens.set(token, user)
}

export function signedIn(req: Request, res: Response, next: NextFunction) {
  const user = tokens.get((req.get('authorization') ?? '').replace(/^Bearer /, ''))
  if (!user) {
    res.status(401).json({ error: 'sign in first' })
    return
  }
  res.locals.user = user
  next()
}

const WINDOW_MS = 60_000
const PER_WINDOW = 20
const recent = new Map<string, number[]>()

export function limited(req: Request, res: Response, next: NextFunction) {
  const user = res.locals.user as string
  const since = Date.now() - WINDOW_MS
  const calls = (recent.get(user) ?? []).filter((at) => at > since)
  if (calls.length >= PER_WINDOW) {
    res.status(429).json({ error: 'try again in a minute' })
    return
  }
  recent.set(user, [...calls, Date.now()])
  next()
}
