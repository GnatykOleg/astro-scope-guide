/** URL of a file from public/, respecting the Vite base path (GitHub Pages serves the app under /<repo>/). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
