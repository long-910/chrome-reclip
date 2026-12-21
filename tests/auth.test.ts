import { beforeEach, describe, expect, it } from 'vitest'
import { installChromeMock, ChromeMock } from './chromeMock'
import { isLocked, tryUnlock } from '../src/utils/auth'
import { hashPassword } from '../src/utils/password'

let chromeMock: ChromeMock

async function enablePassword(password: string, sessionDuration = 60_000) {
  chromeMock.local.settings = {
    passwordEnabled: true,
    passwordHash: await hashPassword(password),
    sessionDuration,
  }
}

beforeEach(() => {
  chromeMock = installChromeMock()
})

describe('auth', () => {
  it('パスワード保護がなければロックしない', async () => {
    expect(await isLocked()).toBe(false)
  })

  it('保護ありでセッションがなければロックする', async () => {
    await enablePassword('secret')
    expect(await isLocked()).toBe(true)
  })

  it('正しいパスワードで解除し、セッションはstorage.sessionに置く', async () => {
    await enablePassword('secret')
    expect(await tryUnlock('wrong')).toBe(false)
    expect(await isLocked()).toBe(true)
    expect(await tryUnlock('secret')).toBe(true)
    expect(await isLocked()).toBe(false)
    expect(chromeMock.session.reclip_auth_session).toBeDefined()
    expect(chromeMock.local.reclip_auth_session).toBeUndefined()
  })

  it('期限切れのセッションではロックする', async () => {
    await enablePassword('secret')
    chromeMock.session.reclip_auth_session = { expiresAt: Date.now() - 1 }
    expect(await isLocked()).toBe(true)
  })

  it('旧バージョンがstorage.localに残したセッションでは解除されない', async () => {
    await enablePassword('secret')
    chromeMock.local.reclip_auth_session = { isAuthenticated: true, expiresAt: Date.now() + 60_000 }
    expect(await isLocked()).toBe(true)
    expect(chromeMock.local.reclip_auth_session).toBeUndefined()
  })
})
