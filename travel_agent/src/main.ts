import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { createApp } from './app.ts'
import { loadPhrases, loadSkills } from './lib/skills.ts'

const provider = createOpenAICompatible({
  name: 'models',
  baseURL: process.env.MODEL_URL ?? 'http://127.0.0.1:11434/v1',
  apiKey: process.env.MODEL_KEY,
})

const skills = await loadSkills(process.env.SKILL_URL)
const phrases = await loadPhrases(process.env.PHRASES_URL)
const app = createApp({ model: provider(process.env.MODEL_NAME ?? 'llama3.2'), skills, phrases })
app.listen(8200, '127.0.0.1', () => console.log('travel agent on http://127.0.0.1:8200'))
