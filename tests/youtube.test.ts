import { describe, expect, it, vi } from 'vitest'
import {
  canonicalVideoUrl,
  fetchYouTubeTitle,
  getYouTubeVideoId,
  isShortsUrl,
} from '../src/utils/youtube'

const ID = 'dQw4w9WgXcQ'

describe('getYouTubeVideoId', () => {
  it.each([
    [`https://www.youtube.com/watch?v=${ID}`, ID],
    [`https://www.youtube.com/watch?list=PL1&v=${ID}&t=42`, ID],
    [`https://youtube.com/watch?v=${ID}`, ID],
    [`https://m.youtube.com/watch?v=${ID}`, ID],
    [`https://youtu.be/${ID}?si=abc`, ID],
    [`https://www.youtube.com/shorts/${ID}`, ID],
    [`https://www.youtube.com/embed/${ID}`, ID],
    [`https://www.youtube.com/live/${ID}`, ID],
  ])('%s から動画IDを取り出す', (url, expected) => {
    expect(getYouTubeVideoId(url)).toBe(expected)
  })

  it.each([
    'https://www.youtube.com/@channel',
    'https://www.youtube.com/watch?v=tooShort',
    `https://example.com/watch?v=${ID}`,
    `https://youtube.com.evil.example/watch?v=${ID}`,
    'javascript:alert(1)',
    'not a url',
  ])('%s は動画として扱わない', (url) => {
    expect(getYouTubeVideoId(url)).toBeUndefined()
  })
})

describe('canonicalVideoUrl / isShortsUrl', () => {
  it('通常の動画はwatch URL、ShortsはShortsのURLにする', () => {
    expect(canonicalVideoUrl(ID)).toBe(`https://www.youtube.com/watch?v=${ID}`)
    expect(canonicalVideoUrl(ID, true)).toBe(`https://www.youtube.com/shorts/${ID}`)
    expect(isShortsUrl(`https://www.youtube.com/shorts/${ID}`)).toBe(true)
    expect(isShortsUrl(`https://www.youtube.com/watch?v=${ID}`)).toBe(false)
  })
})

describe('fetchYouTubeTitle', () => {
  const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 })

  it('oEmbedのタイトルを使う', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(json({ title: '  Title from oEmbed ' }))
    expect(await fetchYouTubeTitle(ID, fetchImpl)).toBe('Title from oEmbed')
    expect(fetchImpl.mock.calls[0][0]).toContain('/oembed?format=json&url=')
  })

  it('oEmbedが失敗したらog:titleを読み、文字参照を戻す', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 401 }))
      .mockResolvedValueOnce(
        new Response('<meta property="og:title" content="Tom &amp; Jerry &quot;Live&quot;">', {
          status: 200,
        }),
      )
    expect(await fetchYouTubeTitle(ID, fetchImpl)).toBe('Tom & Jerry "Live"')
  })

  it('どちらも失敗したらundefined', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('offline'))
    expect(await fetchYouTubeTitle(ID, fetchImpl)).toBeUndefined()
  })
})
