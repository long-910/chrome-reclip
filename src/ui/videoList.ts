import { Lang, t } from '../i18n'

export interface SavedVideo {
  id: string
  videoId?: string
  title: string
  url: string
  domain: string
  savedAt: string
  thumbnailInfo?: {
    url?: string
  }
}

const FALLBACK_THUMBNAIL = () => chrome.runtime.getURL('img/logo-48.png')
const MAX_TITLE_LENGTH = 50

/** 保存データのURLのうち、開いてよいのはhttp(s)だけ */
export function isSafeUrl(url: string): boolean {
  try {
    const { protocol } = new URL(url)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}

function truncate(text: string): string {
  return text.length > MAX_TITLE_LENGTH ? text.substring(0, MAX_TITLE_LENGTH - 3) + '...' : text
}

function sortByNewest(videos: SavedVideo[]): SavedVideo[] {
  return [...videos].sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
  )
}

function renderEmpty(container: HTMLElement, lang: Lang): void {
  const empty = document.createElement('div')
  empty.className = 'empty-state'

  const message = document.createElement('p')
  message.textContent = t('noVideos', lang)

  const help = document.createElement('p')
  help.className = 'help-text'
  help.textContent = t('howTo', lang)

  const steps = document.createElement('ol')
  for (const key of ['howToStep1', 'howToStep2', 'howToStep3']) {
    const li = document.createElement('li')
    li.textContent = t(key, lang)
    steps.appendChild(li)
  }

  empty.append(message, help, steps)
  container.appendChild(empty)
}

function renderItem(video: SavedVideo, lang: Lang, onDelete: (id: string) => void): HTMLElement {
  const item = document.createElement('div')
  item.className = 'video-item'

  const title = video.title || t('noVideos', lang)

  const img = document.createElement('img')
  img.className = 'video-thumbnail'
  img.alt = truncate(title)
  const thumbnail = video.thumbnailInfo?.url
  img.src = thumbnail && isSafeUrl(thumbnail) ? thumbnail : FALLBACK_THUMBNAIL()
  // インラインのonerrorはMV3のCSPで動かないため、リスナーで差し替える
  img.addEventListener(
    'error',
    () => {
      img.src = FALLBACK_THUMBNAIL()
    },
    { once: true },
  )

  const info = document.createElement('div')
  info.className = 'video-info'

  const titleEl = document.createElement('h3')
  titleEl.className = 'video-title'
  titleEl.title = title
  titleEl.textContent = truncate(title)

  const domain = document.createElement('p')
  domain.className = 'video-domain'
  domain.textContent = video.domain

  const deleteBtn = document.createElement('button')
  deleteBtn.className = 'delete-btn'
  deleteBtn.type = 'button'
  deleteBtn.textContent = t('delete', lang)
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (confirm(t('confirmDelete', lang))) onDelete(video.id)
  })

  info.append(titleEl, domain, deleteBtn)
  item.append(img, info)

  item.addEventListener('click', () => {
    if (isSafeUrl(video.url)) chrome.tabs.create({ url: video.url })
  })
  return item
}

/** 保存した動画の一覧を描画する。テキストはすべてtextContentで入れる */
export async function renderVideoList(container: HTMLElement, lang: Lang): Promise<void> {
  const result = await chrome.storage.local.get('savedVideos')
  const videos = (result.savedVideos || []) as SavedVideo[]

  container.replaceChildren()
  if (videos.length === 0) {
    renderEmpty(container, lang)
    return
  }

  const onDelete = async (id: string) => {
    const current = ((await chrome.storage.local.get('savedVideos')).savedVideos || []) as SavedVideo[]
    await chrome.storage.local.set({ savedVideos: current.filter((v) => v.id !== id) })
  }

  for (const video of sortByNewest(videos)) {
    container.appendChild(renderItem(video, lang, onDelete))
  }
}
