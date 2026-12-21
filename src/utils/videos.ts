import type { SavedVideo } from '../ui/videoList'
import {
  canonicalVideoUrl,
  fetchYouTubeTitle,
  getYouTubeVideoId,
  isShortsUrl,
  thumbnailUrl,
} from './youtube'

export type SaveResult =
  | { status: 'saved'; video: SavedVideo }
  | { status: 'duplicate'; video: SavedVideo }
  | { status: 'unsupported' }

export async function getSavedVideos(): Promise<SavedVideo[]> {
  const result = await chrome.storage.local.get('savedVideos')
  return (result.savedVideos || []) as SavedVideo[]
}

/** 保存済みの動画IDを求める。古いデータはvideoIdを持たないのでURLから取り出す */
export function videoIdOf(video: SavedVideo): string | undefined {
  return video.videoId || getYouTubeVideoId(video.url)
}

export function findDuplicate(videos: SavedVideo[], videoId: string): SavedVideo | undefined {
  return videos.find((v) => videoIdOf(v) === videoId)
}

/**
 * YouTube動画を保存する。同じ動画が保存済みなら保存せずduplicateを返す。
 * titleHintはページから分かっているタイトル(タブのタイトルなど)。取得に失敗したときに使う。
 */
export async function saveYouTubeVideo(rawUrl: string, titleHint?: string): Promise<SaveResult> {
  const videoId = getYouTubeVideoId(rawUrl)
  if (!videoId) return { status: 'unsupported' }

  const existing = findDuplicate(await getSavedVideos(), videoId)
  if (existing) return { status: 'duplicate', video: existing }

  const title =
    (await fetchYouTubeTitle(videoId)) || cleanTabTitle(titleHint) || videoId

  const video: SavedVideo = {
    id: Date.now().toString(),
    videoId,
    title,
    url: canonicalVideoUrl(videoId, isShortsUrl(rawUrl)),
    domain: 'youtube.com',
    savedAt: new Date().toISOString(),
    thumbnailInfo: { url: thumbnailUrl(videoId) },
  }

  // タイトル取得の間に別の保存が入っても重複しないよう、書き込み直前にもう一度確かめる
  const latest = await getSavedVideos()
  const raced = findDuplicate(latest, videoId)
  if (raced) return { status: 'duplicate', video: raced }
  await chrome.storage.local.set({ savedVideos: [...latest, video] })
  return { status: 'saved', video }
}

function cleanTabTitle(title?: string): string | undefined {
  const cleaned = title?.replace(/^\(\d+\)\s*/, '').replace(/\s*-\s*YouTube$/, '').trim()
  return cleaned || undefined
}
