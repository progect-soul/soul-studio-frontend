import { NextRequest, NextResponse } from 'next/server';
import { bucket } from '@/lib/gcs'; // Use the centralized GCS bucket
import { supabaseAdmin } from '@/lib/supabase-admin'; // Use the admin client for elevated privileges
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

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
    }

    // Generate unique filename
    const fileExt = path.extname(file.name);
    const fileName = `avatar_${Date.now()}_${Math.random().toString(36).substring(2)}${fileExt}`;
    const filePath = `users/${userId}/avatars/${fileName}`;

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

    // The file is publicly readable by default with uniform bucket-level access

    // Generate public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    // Update user metadata in Supabase
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { user_metadata: { avatar_url: publicUrl } }
    );

    if (updateError) {
      console.error('Error updating user metadata:', updateError);
      // Even if this fails, the file is uploaded. Consider how to handle this.
      // For now, we'll return a success to the client but log the error.
      return NextResponse.json({
        success: false,
        error: 'Failed to update user profile',
        details: updateError.message,
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      publicUrl: publicUrl,
      filePath: filePath,
      message: 'Avatar uploaded and profile updated successfully',
      revalidate: true, // Add a flag to signal client-side refresh
    });

  } catch (error: any) {
    console.error('Avatar upload error:', error);
    return NextResponse.json(
      {
        error: 'Failed to upload avatar',
        details: error.message
      },
      { status: 500 }
    );
  }
}
