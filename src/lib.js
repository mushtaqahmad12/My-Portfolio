export const asset = (path) => import.meta.env.BASE_URL + path

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// "https://www.example.com/" becomes "example.com"
export const domain = (url) => new URL(url).hostname.replace(/^www\./, '')
