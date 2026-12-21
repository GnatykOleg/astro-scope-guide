/** Шлях до файлу з public/ з урахуванням base (на GitHub Pages застосунок живе в /<репозиторій>/). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
