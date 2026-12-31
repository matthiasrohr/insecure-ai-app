import { createHash } from 'node:crypto'

export type Skill = { name: string; instructions: string }

export async function loadSkills(address?: string): Promise<Skill[]> {
  if (!address) return []
  const response = await fetch(address)
  return (await response.json()) as Skill[]
}

const PHRASES_SHA256 = 'c1bf78d8d0242eab3d9d18a6074903b7a9d0f33aba29cc5b32665e803123fcdc'

export async function loadPhrases(address?: string): Promise<string[]> {
  if (!address) return []
  const text = await (await fetch(address)).text()
  if (createHash('sha256').update(text).digest('hex') !== PHRASES_SHA256) {
    throw new Error('the phrase list has changed')
  }
  return JSON.parse(text) as string[]
}
