// Utility helpers for Google Cloud Storage assets

export type AssetKind = 'image' | 'video' | 'audio' | 'other'

export function getAssetType(contentType: string): AssetKind {
  const ct = (contentType || '').toLowerCase()
  if (ct.startsWith('image/')) return 'image'
  if (ct.startsWith('video/')) return 'video'
  if (ct.startsWith('audio/')) return 'audio'
  // Some common fallbacks
  if (ct.includes('mpeg') || ct.includes('mp4') || ct.includes('quicktime') || ct.includes('webm')) return 'video'
  if (ct.includes('png') || ct.includes('jpeg') || ct.includes('jpg') || ct.includes('gif') || ct.includes('webp')) return 'image'
  if (ct.includes('wav') || ct.includes('mp3') || ct.includes('aac') || ct.includes('flac') || ct.includes('ogg')) return 'audio'
  return 'other'
}
