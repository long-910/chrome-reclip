// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { installChromeMock, ChromeMock } from './chromeMock'
import { requireUnlock } from '../src/ui/authGate'
import { hashPassword } from '../src/utils/password'

let chromeMock: ChromeMock

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setInterval'] })
  chromeMock = installChromeMock()
  document.documentElement.className = ''
  document.head.innerHTML = ''
  document.body.innerHTML = '<div id="content">secret list</div>'
})

const flush = () => new Promise((r) => setTimeout(r, 0))

describe('requireUnlock', () => {
  it('保護なしならすぐに通す', async () => {
    await requireUnlock('ja')
    expect(document.getElementById('reclipAuthGate')).toBeNull()
  })

  it('保護ありなら、正しいパスワードまで画面を隠して待つ', async () => {
    chromeMock.local.settings = { passwordEnabled: true, passwordHash: await hashPassword('secret') }
    let unlocked = false
    const pending = requireUnlock('ja').then(() => (unlocked = true))
    await flush()

    const gate = document.getElementById('reclipAuthGate') as HTMLFormElement
    expect(gate).not.toBeNull()
    expect(document.documentElement.classList.contains('reclip-locked')).toBe(true)

    const input = gate.querySelector('input') as HTMLInputElement
    input.value = 'wrong'
    gate.dispatchEvent(new Event('submit', { cancelable: true }))
    await flush()
    await flush()
    expect(unlocked).toBe(false)
    expect(gate.querySelector('.error')!.textContent).not.toBe('')

    input.value = 'secret'
    gate.dispatchEvent(new Event('submit', { cancelable: true }))
    await pending
    expect(unlocked).toBe(true)
    expect(document.getElementById('reclipAuthGate')).toBeNull()
    expect(document.documentElement.classList.contains('reclip-locked')).toBe(false)
  })
})
