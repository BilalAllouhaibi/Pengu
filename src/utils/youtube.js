export const YT_API = 'https://www.googleapis.com/youtube/v3'
export const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY

export function parseThumbnails(snippet) {
  const t = snippet.thumbnails
  return [
    t.default || { url: '' },
    t.medium || t.default || { url: '' },
  ]
}
