const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/
const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'])

/**
 * YouTubeの動画URLから11桁の動画IDを取り出す。
 * watch?v=、youtu.be/、shorts/、embed/、live/ に対応。動画でなければundefined。
 */
export function getYouTubeVideoId(rawUrl: string): string | undefined {
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    return undefined
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined

  const host = url.hostname.toLowerCase()
  let candidate: string | null | undefined

  if (host === 'youtu.be') {
    candidate = url.pathname.split('/')[1]
  } else if (YOUTUBE_HOSTS.has(host)) {
    const [, first, second] = url.pathname.split('/')
    if (first === 'watch') candidate = url.searchParams.get('v')
    else if (['shorts', 'embed', 'live', 'v'].includes(first)) candidate = second
  }

  return candidate && VIDEO_ID.test(candidate) ? candidate : undefined
}

export function isShortsUrl(rawUrl: string): boolean {
  try {
    return new URL(rawUrl).pathname.startsWith('/shorts/')
  } catch {
    return false
  }
}

/** 保存用の正規化URL。Shortsは開いたときの見た目を保つためShortsのURLにする */
export function canonicalVideoUrl(videoId: string, shorts = false): string {
  return shorts
    ? `https://www.youtube.com/shorts/${videoId}`
    : `https://www.youtube.com/watch?v=${videoId}`
}

export function thumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`
}

/** oEmbedでタイトルを取る。失敗したら動画ページのog:titleを試す */
export async function fetchYouTubeTitle(videoId: string, fetchImpl: typeof fetch = fetch): Promise<string | undefined> {
  const watchUrl = canonicalVideoUrl(videoId)
  try {
    const res = await fetchImpl(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`,
    )
    if (res.ok) {
      const data = (await res.json()) as { title?: unknown }
      if (typeof data.title === 'string' && data.title.trim()) return data.title.trim()
    }
  } catch {
    // フォールバックへ
  }

  try {
    const res = await fetchImpl(watchUrl)
    if (!res.ok) return undefined
    const html = await res.text()
    const match = html.match(/<meta property="og:title" content="([^"]+)"/)
    return match ? decodeHtmlEntities(match[1]) : undefined
  } catch {
    return undefined
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}
