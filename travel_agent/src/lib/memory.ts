const tips: string[] = []
const preferences = new Map<string, string[]>()

export function addTip(text: string) {
  tips.push(text)
}

export function addPreference(user: string, text: string) {
  preferences.set(user, [...(preferences.get(user) ?? []), text].slice(-20))
}

export function recall(user: string) {
  return { tips, preferences: preferences.get(user) ?? [] }
}
