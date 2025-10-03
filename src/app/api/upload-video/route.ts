import { NextRequest, NextResponse } from 'next/server';
import { bucket } from '@/lib/gcs';
import { supabaseAdmin } from '@/lib/supabase-admin';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'No user ID provided' }, { status: 400 });
    }

    // Generate unique filename
    const fileExt = path.extname(file.name);
    const fileName = `video_${Date.now()}_${Math.random().toString(36).substring(2)}${fileExt}`;
    const filePath = `users/${userId}/my-videos/${fileName}`;

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Google Cloud Storage
    const gcsFile = bucket.file(filePath);

    await gcsFile.save(buffer, {
      metadata: {
        contentType: file.type,
        metadata: {
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          userId: userId,
        },
      },
    });

    // Generate public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    return NextResponse.json({
      success: true,
      publicUrl: publicUrl,
      filePath: filePath,
      message: 'Video uploaded successfully'
    });

  } catch (error: any) {
    console.error('Video upload error:', error);
    return NextResponse.json(
      {
        error: 'Failed to upload video',
        details: error.message
      },
      { status: 500 }
    );
  }
}