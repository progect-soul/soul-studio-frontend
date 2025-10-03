import { NextRequest, NextResponse } from 'next/server';

import { bucket, isGCSAvailable } from '@/lib/gcs';
import { getAssetType } from '@/lib/gcs-helpers';

function buildPublicUrl(objectName: string): string {
  const bucketName = (bucket as unknown as { name?: string }).name || process.env.GCS_BUCKET_NAME;
  const encoded = objectName
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://storage.googleapis.com/${bucketName}/${encoded}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  if (!isGCSAvailable()) {
    console.warn('GCS not properly configured - returning empty assets list');
    return NextResponse.json(
      {
        items: [],
        warning: 'GCS not configured - no user assets available',
      },
      { status: 200 },
    );
  }

  try {
    const prefix = `users/${userId}/my-videos/`;
    const [files] = await bucket.getFiles({ prefix });

    const assets = (files || []).map((file: any) => ({
      url: buildPublicUrl(file.name),
      name: file.name.replace(prefix, ''),
      path: file.name,
      type: getAssetType(file.metadata?.contentType || ''),
      createdAt: file.metadata?.timeCreated,
    }));

    return NextResponse.json({ items: assets });
  } catch (error: any) {
    console.error('Failed to fetch user assets from GCS:', error);
    return NextResponse.json(
      {
        items: [],
        error: 'GCS authentication failed - please check service account configuration',
        details: error?.message,
      },
      { status: 502 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');

  if (!path) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 });
  }

  if (!isGCSAvailable()) {
    return NextResponse.json(
      {
        error: 'GCS not configured - cannot delete files',
        success: false,
      },
      { status: 503 },
    );
  }

  try {
    await bucket.file(path).delete();
    return NextResponse.json({ success: true, message: 'File deleted successfully' });
  } catch (error: any) {
    console.error('Failed to delete user asset from GCS:', error);
    return NextResponse.json(
      { error: 'Failed to delete user asset', details: error?.message },
      { status: 500 },
    );
  }
}
