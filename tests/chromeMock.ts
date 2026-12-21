import { vi } from 'vitest'

type Store = Record<string, unknown>

function area(store: Store) {
  const pick = (keys?: string | string[] | null) => {
    if (keys == null) return { ...store }
    const list = Array.isArray(keys) ? keys : [keys]
    return Object.fromEntries(list.filter((k) => k in store).map((k) => [k, store[k]]))
  }
  return {
    get: vi.fn((keys?: string | string[] | null, cb?: (r: Store) => void) => {
      const result = pick(keys)
      cb?.(result)
      return Promise.resolve(result)
    }),
    set: vi.fn((items: Store, cb?: () => void) => {
      Object.assign(store, items)
      cb?.()
      return Promise.resolve()
    }),
    remove: vi.fn((keys: string | string[], cb?: () => void) => {
      for (const k of Array.isArray(keys) ? keys : [keys]) delete store[k]
      cb?.()
      return Promise.resolve()
    }),
  }
}

export interface ChromeMock {
  local: Store
  session: Store
  tabsCreate: ReturnType<typeof vi.fn>
}

/** テスト用の最小限のchrome API。storageはメモリ上に持つ */
export function installChromeMock(): ChromeMock {
  const local: Store = {}
  const session: Store = {}
  const tabsCreate = vi.fn()
  ;(globalThis as any).chrome = {
    storage: { local: area(local), session: area(session) },
    runtime: { getURL: (path: string) => `chrome-extension://test/${path}` },
    tabs: { create: tabsCreate },
  }
  return { local, session, tabsCreate }
}
