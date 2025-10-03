import { NextRequest, NextResponse } from 'next/server';

import { bucket, isGCSAvailable, GCSAsset, GCSAssetsByCategory, GCSSoundGroups } from '@/lib/gcs';
import { getAssetType } from '@/lib/gcs-helpers';

function encodeObjectName(name: string): string {
  return name
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const detailed = searchParams.get('detailed') === 'true';
  const prefix = searchParams.get('prefix') ?? '';

  if (!isGCSAvailable()) {
    return NextResponse.json(
      {
        success: false,
        error: 'GCS not configured',
        details: 'Provide GOOGLE_APPLICATION_CREDENTIALS or inline credentials on the server.',
      },
      { status: 503 },
    );
  }

  try {
    const [files] = await bucket.getFiles({ prefix });
    const bucketName = (bucket as unknown as { name?: string }).name || 
                      process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 
                      process.env.NEXT_PUBLIC_GCS_BUCKET_NAME ||
                      process.env.GCS_BUCKET_NAME;

    const rawAssets = (files || []).map((file: any) => {
      const contentType = file.metadata?.contentType || '';
      const assetType = getAssetType(contentType);
      
      return {
        name: file.name,
        url: `https://storage.googleapis.com/${bucketName}/${encodeObjectName(file.name)}`,
        contentType,
        size: file.metadata?.size ? Number(file.metadata.size) : undefined,
        updated: file.metadata?.updated,
        type: assetType === 'video' ? 'video' : assetType === 'audio' ? 'audio' : assetType === 'image' ? 'image' : 'other',
      } as GCSAsset;
    });

    // Categorize assets according to the expected structure
    const categorizedAssets: GCSAssetsByCategory = {
      images: rawAssets.filter(asset => asset.type === 'image'),
      sounds: {
        ambience: rawAssets.filter(asset => asset.type === 'audio' && asset.name.toLowerCase().includes('ambience')),
        animals: rawAssets.filter(asset => asset.type === 'audio' && asset.name.toLowerCase().includes('animal')),
        sfx: rawAssets.filter(asset => asset.type === 'audio' && (asset.name.toLowerCase().includes('sfx') || asset.name.toLowerCase().includes('effect'))),
        vehicles: rawAssets.filter(asset => asset.type === 'audio' && asset.name.toLowerCase().includes('vehicle')),
        other: rawAssets.filter(asset => asset.type === 'audio' && 
          !asset.name.toLowerCase().includes('ambience') &&
          !asset.name.toLowerCase().includes('animal') &&
          !asset.name.toLowerCase().includes('sfx') &&
          !asset.name.toLowerCase().includes('effect') &&
          !asset.name.toLowerCase().includes('vehicle')
        ),
      } as GCSSoundGroups,
      other: rawAssets.filter(asset => asset.type === 'other'),
    };

    return NextResponse.json({
      success: true,
      bucket: bucketName,
      data: categorizedAssets,
      detailed,
      prefix,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching GCS assets via SDK:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch GCS assets using Storage SDK',
        details: message,
      },
      { status: 500 },
    );
  }
}
