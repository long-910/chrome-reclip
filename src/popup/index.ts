import './index.css'
import { Lang, getDefaultLang, t, ReclipSettings } from '../i18n'
import { requireUnlock } from '../ui/authGate'
import { renderVideoList } from '../ui/videoList'
import { saveYouTubeVideo } from '../utils/videos'
import { getYouTubeVideoId } from '../utils/youtube'

let currentLang: Lang = getDefaultLang()

async function loadLang(): Promise<void> {
  const result = await chrome.storage.local.get('reclipSettings')
  currentLang = ((result.reclipSettings as ReclipSettings | undefined)?.lang as Lang) || getDefaultLang()
}

function renderTexts(): void {
  const texts: Record<string, string> = {
    titleLabel: 'savedVideos',
    deleteAll: 'deleteAll',
    openList: 'openList',
    settingsText: 'settings',
    saveCurrent: 'saveCurrent',
  }
  for (const [id, key] of Object.entries(texts)) {
    const el = document.getElementById(id)
    if (el) el.textContent = t(key, currentLang)
  }
}

async function displayVideos(): Promise<void> {
  const videoList = document.getElementById('videoList')
  if (videoList) await renderVideoList(videoList, currentLang)
}

async function activeTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  return tab
}

// 今のタブがYouTube動画のときだけ「このページの動画を保存」を押せるようにする
async function setupSaveCurrent(): Promise<void> {
  const button = document.getElementById('saveCurrent') as HTMLButtonElement | null
  const status = document.getElementById('saveStatus')
  if (!button || !status) return

  const tab = await activeTab()
  if (!tab?.url || !getYouTubeVideoId(tab.url)) {
    button.disabled = true
    status.textContent = t('saveCurrentUnsupported', currentLang)
    return
  }

  button.addEventListener('click', async () => {
    button.disabled = true
    const result = await saveYouTubeVideo(tab.url!, tab.title)
    status.textContent =
      result.status === 'saved'
        ? t('saveCurrentDone', currentLang)
        : result.status === 'duplicate'
          ? t('saveCurrentDuplicate', currentLang)
          : t('saveCurrentUnsupported', currentLang)
  })
}

function setupEventListeners(): void {
  document.getElementById('settingsLink')?.addEventListener('click', (e) => {
    e.preventDefault()
    chrome.tabs.create({ url: chrome.runtime.getURL('src/popup/settings.html') })
  })
  document.getElementById('deleteAll')?.addEventListener('click', async () => {
    if (confirm(t('confirmDeleteAll', currentLang))) {
      await chrome.storage.local.set({ savedVideos: [] })
    }
  })
  document.getElementById('openList')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('src/pages/saved.html') })
  })
}

async function initialize(): Promise<void> {
  await loadLang()
  await requireUnlock(currentLang)
  renderTexts()
  setupEventListeners()
  await setupSaveCurrent()
  await displayVideos()

  chrome.storage.onChanged.addListener(async (changes, namespace) => {
    if (namespace !== 'local') return
    if (changes.reclipSettings) {
      await loadLang()
      renderTexts()
    }
    if (changes.savedVideos || changes.reclipSettings) await displayVideos()
  })
}

initialize().catch((error) => console.error('[ReClip] 初期化に失敗しました:', error))
