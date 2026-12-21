import { beforeEach, describe, expect, it, vi } from 'vitest'
import { installChromeMock, ChromeMock } from './chromeMock'

vi.mock('../src/utils/youtube', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/utils/youtube')>()
  return { ...actual, fetchYouTubeTitle: vi.fn(async () => 'Fetched title') }
})

import { saveYouTubeVideo } from '../src/utils/videos'
import { fetchYouTubeTitle } from '../src/utils/youtube'

const ID = 'dQw4w9WgXcQ'
let chromeMock: ChromeMock

beforeEach(() => {
  chromeMock = installChromeMock()
  vi.mocked(fetchYouTubeTitle).mockResolvedValue('Fetched title')
})

describe('saveYouTubeVideo', () => {
  it('動画を正規化したURLで保存する', async () => {
    const result = await saveYouTubeVideo(`https://youtu.be/${ID}?si=x`)
    expect(result.status).toBe('saved')
    const saved = chromeMock.local.savedVideos as any[]
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({
      videoId: ID,
      title: 'Fetched title',
      url: `https://www.youtube.com/watch?v=${ID}`,
      thumbnailInfo: { url: `https://img.youtube.com/vi/${ID}/mqdefault.jpg` },
    })
  })

  it('ShortsはShortsのURLで保存する', async () => {
    await saveYouTubeVideo(`https://www.youtube.com/shorts/${ID}`)
    expect((chromeMock.local.savedVideos as any[])[0].url).toBe(
      `https://www.youtube.com/shorts/${ID}`,
    )
  })

  it('同じ動画は二重に保存しない(古いデータのURLでも判定する)', async () => {
    chromeMock.local.savedVideos = [
      { id: '1', title: 'old', url: `https://www.youtube.com/watch?v=${ID}&t=5`, domain: 'youtube.com', savedAt: '2025-01-01T00:00:00Z' },
    ]
    const result = await saveYouTubeVideo(`https://www.youtube.com/shorts/${ID}`)
    expect(result.status).toBe('duplicate')
    expect(chromeMock.local.savedVideos as any[]).toHaveLength(1)
  })

  it('YouTube動画でなければ保存しない', async () => {
    const result = await saveYouTubeVideo('https://example.com/video')
    expect(result.status).toBe('unsupported')
    expect(chromeMock.local.savedVideos).toBeUndefined()
  })

  it('タイトルが取れなければタブのタイトルを使う', async () => {
    vi.mocked(fetchYouTubeTitle).mockResolvedValue(undefined)
    await saveYouTubeVideo(`https://www.youtube.com/watch?v=${ID}`, '(3) My video - YouTube')
    expect((chromeMock.local.savedVideos as any[])[0].title).toBe('My video')
  })
})
