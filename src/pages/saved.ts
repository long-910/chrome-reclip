import { Lang, getDefaultLang, t, ReclipSettings } from '../i18n'
import { requireUnlock } from '../ui/authGate'
import { renderVideoList } from '../ui/videoList'

let currentLang: Lang = getDefaultLang()

async function loadLang(): Promise<void> {
  const result = await chrome.storage.local.get('reclipSettings')
  currentLang = ((result.reclipSettings as ReclipSettings | undefined)?.lang as Lang) || getDefaultLang()
}

function renderTexts(): void {
  const texts: Record<string, string> = {
    titleLabel: 'savedVideos',
    deleteAll: 'deleteAll',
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

async function initialize(): Promise<void> {
  await loadLang()
  // 一覧ページもポップアップと同じくパスワード保護の対象にする
  await requireUnlock(currentLang)
  renderTexts()

  document.getElementById('deleteAll')?.addEventListener('click', async () => {
    if (confirm(t('confirmDeleteAll', currentLang))) {
      await chrome.storage.local.set({ savedVideos: [] })
    }
  })
  document.getElementById('settingsLink')?.addEventListener('click', (e) => {
    e.preventDefault()
    chrome.tabs.create({ url: chrome.runtime.getURL('src/popup/settings.html') })
  })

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
