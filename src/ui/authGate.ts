import { Lang, t } from '../i18n'
import { getPasswordSettings, isLocked, startSession, tryUnlock } from '../utils/auth'

const GATE_ID = 'reclipAuthGate'
const LOCKED_CLASS = 'reclip-locked'
const CHECK_INTERVAL = 60 * 1000

const STYLE = `
.${LOCKED_CLASS} body > :not(#${GATE_ID}) { display: none !important; }
#${GATE_ID} {
  text-align: center;
  padding: 32px 20px;
  margin: 16px auto;
  max-width: 360px;
  background: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
#${GATE_ID} h3 { color: #2c3e50; font-size: 1.2em; margin: 0 0 20px; font-weight: 600; }
#${GATE_ID} input {
  padding: 12px; margin: 8px 0; width: 240px; max-width: 100%;
  border: 2px solid #e0e0e0; border-radius: 6px; font-size: 1em;
}
#${GATE_ID} input:focus { outline: none; border-color: #4CAF50; }
#${GATE_ID} button {
  padding: 12px 24px; background: #4CAF50; color: #fff; border: none;
  border-radius: 6px; cursor: pointer; margin-top: 16px; font-size: 1em;
}
#${GATE_ID} button:hover { background: #45a049; }
#${GATE_ID} .error { color: #c62828; min-height: 1.2em; margin: 8px 0 0; }
`

function injectStyle(): void {
  if (document.getElementById(`${GATE_ID}Style`)) return
  const style = document.createElement('style')
  style.id = `${GATE_ID}Style`
  style.textContent = STYLE
  document.head.appendChild(style)
}

function buildGate(lang: Lang, onUnlocked: () => void): HTMLElement {
  const gate = document.createElement('form')
  gate.id = GATE_ID

  const heading = document.createElement('h3')
  heading.textContent = t('passwordEnter', lang)

  const input = document.createElement('input')
  input.type = 'password'
  input.autocomplete = 'current-password'
  input.placeholder = t('password', lang)

  const button = document.createElement('button')
  button.type = 'submit'
  button.textContent = t('passwordSubmit', lang)

  const error = document.createElement('p')
  error.className = 'error'

  gate.append(heading, input, document.createElement('br'), button, error)
  gate.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (await tryUnlock(input.value)) {
      onUnlocked()
    } else {
      error.textContent = t('invalidPassword', lang)
      input.value = ''
      input.focus()
    }
  })
  setTimeout(() => input.focus(), 0)
  return gate
}

/**
 * パスワード保護が有効なら、解除されるまで画面を隠してパスワードを求める。
 * 解除済み(または保護なし)になったら解決する。保存データの描画はこの後に行うこと。
 */
export async function requireUnlock(lang: Lang): Promise<void> {
  if (!(await isLocked())) {
    await refreshSessionIfProtected()
    startLockWatcher()
    return
  }
  injectStyle()
  document.documentElement.classList.add(LOCKED_CLASS)
  await new Promise<void>((resolve) => {
    const gate = buildGate(lang, () => {
      gate.remove()
      document.documentElement.classList.remove(LOCKED_CLASS)
      resolve()
    })
    document.body.prepend(gate)
  })
  startLockWatcher()
}

// 操作中のページではセッションを延長する(従来の挙動を維持)
async function refreshSessionIfProtected(): Promise<void> {
  const settings = await getPasswordSettings()
  if (settings.passwordEnabled && settings.passwordHash) await startSession()
}

let watcher: number | undefined
function startLockWatcher(): void {
  if (watcher !== undefined) return
  watcher = window.setInterval(async () => {
    if (await isLocked()) location.reload()
  }, CHECK_INTERVAL)
}
