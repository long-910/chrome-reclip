import { Lang, getDefaultLang, t, ReclipSettings } from '../i18n'
import { SaveResult, saveYouTubeVideo } from '../utils/videos'

// 右クリックしたリンクが動画なら保存(通常の動画・Shorts・youtu.be)
const LINK_PATTERNS = [
  '*://*.youtube.com/watch?*',
  '*://*.youtube.com/shorts/*',
  '*://youtu.be/*',
]
// 動画ページ上(リンク以外)で右クリックしたとき、そのページを保存
const PAGE_PATTERNS = ['*://*.youtube.com/watch?*', '*://*.youtube.com/shorts/*']

const MENU_SAVE_LINK = 'saveVideo'
const MENU_SAVE_PAGE = 'saveCurrentPage'

async function currentLang(): Promise<Lang> {
  const result = await chrome.storage.local.get('reclipSettings')
  return ((result.reclipSettings as ReclipSettings | undefined)?.lang as Lang) || getDefaultLang()
}

async function createMenus(): Promise<void> {
  const lang = await currentLang()
  await chrome.contextMenus.removeAll()
  chrome.contextMenus.create({
    id: MENU_SAVE_LINK,
    title: t('menuSaveLink', lang),
    contexts: ['link'],
    targetUrlPatterns: LINK_PATTERNS,
  })
  chrome.contextMenus.create({
    id: MENU_SAVE_PAGE,
    title: t('menuSavePage', lang),
    contexts: ['page', 'video'],
    documentUrlPatterns: PAGE_PATTERNS,
  })
}

async function notify(result: SaveResult): Promise<void> {
  const lang = await currentLang()
  const message =
    result.status === 'saved'
      ? t('noticeSaved', lang)
      : result.status === 'duplicate'
        ? t('noticeDuplicate', lang)
        : t('noticeUnsupported', lang)
  const title = result.status === 'unsupported' ? 'ReClip' : result.video.title
  chrome.notifications.create({
    type: 'basic',
    iconUrl: chrome.runtime.getURL('img/logo-48.png'),
    title,
    message,
  })
}

async function save(url: string | undefined, titleHint?: string): Promise<void> {
  if (!url) return
  try {
    await notify(await saveYouTubeVideo(url, titleHint))
  } catch (error) {
    console.error('[ReClip] 保存に失敗しました:', error)
  }
}

chrome.runtime.onInstalled.addListener(() => {
  createMenus()
})

chrome.storage.onChanged.addListener((changes, namespace) => {
  // 言語を変えたらメニュー名も合わせる
  if (namespace === 'local' && changes.reclipSettings) createMenus()
})

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === MENU_SAVE_LINK) {
    save(info.linkUrl)
  } else if (info.menuItemId === MENU_SAVE_PAGE) {
    save(info.pageUrl || tab?.url, tab?.title)
  }
})

// キーボードショートカット(既定: Alt+Shift+S)で今のタブの動画を保存
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'save-current-video') return
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  await save(tab?.url, tab?.title)
})
