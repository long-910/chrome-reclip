// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { installChromeMock, ChromeMock } from './chromeMock'
import { renderVideoList } from '../src/ui/videoList'

let chromeMock: ChromeMock

beforeEach(() => {
  chromeMock = installChromeMock()
  document.body.innerHTML = '<div id="list"></div>'
})

const list = () => document.getElementById('list')!

describe('renderVideoList', () => {
  it('タイトルはHTMLとして解釈せず文字のまま出す', async () => {
    chromeMock.local.savedVideos = [
      {
        id: '1',
        title: '<img src=x onerror="alert(1)">',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        domain: 'youtube.com',
        savedAt: '2026-01-01T00:00:00Z',
      },
    ]
    await renderVideoList(list(), 'ja')
    expect(list().querySelectorAll('img')).toHaveLength(1) // サムネイルだけ
    expect(list().querySelector('.video-title')!.textContent).toBe('<img src=x onerror="alert(1)">')
  })

  it('http(s)以外のURLは開かない', async () => {
    chromeMock.local.savedVideos = [
      { id: '1', title: 'bad', url: 'javascript:alert(1)', domain: 'x', savedAt: '2026-01-01T00:00:00Z' },
    ]
    await renderVideoList(list(), 'ja')
    ;(list().querySelector('.video-item') as HTMLElement).click()
    expect(chromeMock.tabsCreate).not.toHaveBeenCalled()
  })

  it('サムネイルが読めなければ拡張機能のロゴに差し替える', async () => {
    chromeMock.local.savedVideos = [
      {
        id: '1',
        title: 't',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        domain: 'youtube.com',
        savedAt: '2026-01-01T00:00:00Z',
        thumbnailInfo: { url: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg' },
      },
    ]
    await renderVideoList(list(), 'ja')
    const img = list().querySelector('img')!
    img.dispatchEvent(new Event('error'))
    expect(img.src).toBe('chrome-extension://test/img/logo-48.png')
  })

  it('新しい順に並べ、空のときは使い方を出す', async () => {
    chromeMock.local.savedVideos = [
      { id: 'a', title: 'old', url: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', domain: 'youtube.com', savedAt: '2026-01-01T00:00:00Z' },
      { id: 'b', title: 'new', url: 'https://www.youtube.com/watch?v=bbbbbbbbbbb', domain: 'youtube.com', savedAt: '2026-02-01T00:00:00Z' },
    ]
    await renderVideoList(list(), 'ja')
    const titles = [...list().querySelectorAll('.video-title')].map((e) => e.textContent)
    expect(titles).toEqual(['new', 'old'])

    chromeMock.local.savedVideos = []
    await renderVideoList(list(), 'ja')
    expect(list().querySelector('.empty-state')).not.toBeNull()
  })
})
