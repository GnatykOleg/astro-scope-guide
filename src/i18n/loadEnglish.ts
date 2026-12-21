import { hasEnglish, setEnglish } from './translate'

/** Fetches the English dictionary as a separate chunk the first time English is needed. */
export async function loadEnglish() {
  if (hasEnglish()) return
  const { EN } = await import('./en')
  setEnglish(EN)
}
