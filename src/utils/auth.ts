import { getStorage, getSessionStorage, setSessionStorage } from './storage'
import { verifyPassword } from './password'

const SESSION_KEY = 'reclip_auth_session'
const DEFAULT_SESSION_DURATION = 60 * 60 * 1000 // 60分

export interface PasswordSettings {
  passwordEnabled?: boolean
  passwordHash?: string
  sessionDuration?: number
}

interface AuthSession {
  expiresAt: number
}

export async function getPasswordSettings(): Promise<PasswordSettings> {
  return ((await getStorage('settings')) as PasswordSettings | undefined) || {}
}

function isProtected(settings: PasswordSettings): boolean {
  return !!settings.passwordEnabled && !!settings.passwordHash
}

// 旧バージョンは認証セッションをstorage.localに置いていた。ブラウザを閉じても残るため削除する
async function removeLegacySession(): Promise<void> {
  await chrome.storage.local.remove(SESSION_KEY)
}

/**
 * セッションを開始(または延長)する。
 * storage.sessionはブラウザを閉じると消え、拡張機能のページ以外からは読めない。
 */
export async function startSession(): Promise<void> {
  const settings = await getPasswordSettings()
  const duration = settings.sessionDuration || DEFAULT_SESSION_DURATION
  const session: AuthSession = { expiresAt: Date.now() + duration }
  await setSessionStorage(SESSION_KEY, session)
}

export async function clearSession(): Promise<void> {
  await chrome.storage.session.remove(SESSION_KEY)
}

/** パスワード保護が有効で、有効なセッションがないときにtrue */
export async function isLocked(): Promise<boolean> {
  await removeLegacySession()
  const settings = await getPasswordSettings()
  if (!isProtected(settings)) return false

  const session = (await getSessionStorage(SESSION_KEY)) as AuthSession | undefined
  if (!session || Date.now() > session.expiresAt) {
    await clearSession()
    return true
  }
  return false
}

export async function tryUnlock(password: string): Promise<boolean> {
  const settings = await getPasswordSettings()
  if (!isProtected(settings)) return true
  if (!(await verifyPassword(password, settings.passwordHash!))) return false
  await startSession()
  return true
}
