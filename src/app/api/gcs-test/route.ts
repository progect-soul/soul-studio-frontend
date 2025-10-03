import { NextResponse } from 'next/server';

import { bucket, isGCSAvailable } from '@/lib/gcs';

export async function GET() {
  const config = {
    projectId: process.env.GCP_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || process.env.NEXT_PUBLIC_GCP_PROJECT_ID,
    bucketName: process.env.GCS_BUCKET_NAME || process.env.GOOGLE_CLOUD_STORAGE_BUCKET || process.env.NEXT_PUBLIC_GCS_BUCKET_NAME,
    credentialsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    hasCredentials: isGCSAvailable(),
  };

  if (!config.bucketName) {
    return NextResponse.json(
      {
        success: false,
        config,
        error: 'GCS bucket name not configured',
      },
      { status: 400 },
    );
  }

  if (!isGCSAvailable()) {
    return NextResponse.json(
      {
        success: false,
        config,
        error: 'GCS credentials not available. Configure GOOGLE_APPLICATION_CREDENTIALS or inline service account credentials.',
      },
      { status: 503 },
    );
  }

  try {
    const [files] = await bucket.getFiles({ prefix: '', maxResults: 1 });
    return NextResponse.json({
      success: true,
      config,
      bucketReachable: true,
      sampleObject: files?.[0]?.name ?? null,
    });
  } catch (error) {
    console.error('Storage client error:', error);
    const message = error instanceof Error ? error.message : 'Unknown storage error';
    return NextResponse.json(
      {
        success: false,
        config,
        bucketReachable: false,
        error: message,
      },
      { status: 500 },
    );
  }
}
