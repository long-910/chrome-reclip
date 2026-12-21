import './index.css'
import { Lang, getDefaultLang, t } from '../i18n'
import { requireUnlock } from '../ui/authGate'
import { renderVideoList } from '../ui/videoList'

let currentLang: Lang = getDefaultLang()

async function loadLang(): Promise<void> {
  const result = await chrome.storage.local.get('reclipSettings')
  currentLang = (result.reclipSettings?.lang as Lang) || getDefaultLang()
}

function renderTexts(): void {
  const texts: Record<string, string> = {
    titleLabel: 'savedVideos',
    deleteAll: 'deleteAll',
    openList: 'openList',
    settingsText: 'settings',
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
