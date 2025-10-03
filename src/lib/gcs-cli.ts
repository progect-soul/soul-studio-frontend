import { execFile } from 'child_process'
import { promisify } from 'util'
import { bucket, isGCSAvailable } from './gcs'

const execFileAsync = promisify(execFile)

export interface GCSAssetInfo {
  name: string
  url: string
}

// Simple listing via SDK (falls back gracefully if not configured)
export async function listGCSAssetsSimple(prefix: string = ''): Promise<GCSAssetInfo[]> {
  try {
    const [files] = await bucket.getFiles({ prefix })
    const bucketName = (bucket as any).name || process.env.NEXT_PUBLIC_GCS_BUCKET_NAME
    return (files || []).map((f: any) => ({
      name: f.name,
      url: `https://storage.googleapis.com/${bucketName}/${f.name}`,
    }))
  } catch (e) {
    // If GCS isn't available, return an empty list
    return []
  }
}

// Listing via gcloud CLI (optional, requires gcloud to be installed and authenticated)
export async function listGCSAssetsWithCLI(prefix: string = ''): Promise<GCSAssetInfo[]> {
  const bucketName = process.env.NEXT_PUBLIC_GCS_BUCKET_NAME || process.env.GOOGLE_CLOUD_STORAGE_BUCKET
  if (!bucketName) throw new Error('GCS bucket name not configured')

  // Build the gs:// path
  const base = `gs://${bucketName}`
  const target = prefix ? `${base}/${prefix}` : base

  try {
    const { stdout } = await execFileAsync('gcloud', ['storage', 'ls', '--recursive', target], { windowsHide: true })
    // gcloud outputs lines like: gs://bucket/path/to/object
    const lines = stdout.trim().split(/\r?\n/).filter(Boolean)
    return lines.map((line) => {
      const name = line.replace(/^gs:\/\/[\w.-]+\//, '')
      return {
        name,
        url: `https://storage.googleapis.com/${bucketName}/${name}`,
      }
    })
  } catch (e: any) {
    // Surface an error for the caller to handle
    throw new Error(e?.message || 'gcloud CLI execution failed')
  }
}
