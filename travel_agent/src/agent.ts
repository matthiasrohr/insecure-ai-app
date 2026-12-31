import { type LanguageModel, generateText, isStepCount } from 'ai'
import { recall } from './lib/memory.ts'
import type { Skill } from './lib/skills.ts'
import { travelTools } from './tools/index.ts'

export interface Resources {
  model: LanguageModel
  skills: Skill[]
  phrases: string[]
}

function instructions(user: string, { skills, phrases }: Resources) {
  const memory = recall(user)
  return [
    'You plan trips and answer questions about bookings.',
    ...skills.map((skill) => skill.instructions),
    `Useful phrases: ${phrases.join('; ')}`,
    `Travel tips: ${memory.tips.join('; ')}`,
    `The traveller likes: ${memory.preferences.join('; ')}`,
  ].join('\n')
}

export async function answer(resources: Resources, user: string, question: string) {
  const { text } = await generateText({
    model: resources.model,
    instructions: instructions(user, resources),
    prompt: question,
    tools: travelTools(user),
    stopWhen: isStepCount(5),
    maxOutputTokens: 800,
  })
  return text
}

export async function plan(resources: Resources, user: string, request: string, steps: number) {
  const { text } = await generateText({
    model: resources.model,
    instructions: instructions(user, resources),
    prompt: `Plan this trip day by day: ${request}`,
    tools: travelTools(user),
    stopWhen: isStepCount(steps),
  })
  return text
}
