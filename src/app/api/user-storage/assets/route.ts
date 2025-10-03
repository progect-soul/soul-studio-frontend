import { NextRequest, NextResponse } from 'next/server';
import { userStorageService } from '@/lib/user-storage-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    const assets = await userStorageService.getUserAssets(userId);

    return NextResponse.json({
      success: true,
      assets,
      count: assets.length
    });

  } catch (error) {
    console.error('Error fetching user assets:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch user assets',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const userId = formData.get('userId') as string;
    const file = formData.get('file') as File;
    const category = formData.get('category') as string;
    const metadata = formData.get('metadata') as string;

    if (!userId || !file || !category) {
      return NextResponse.json(
        { error: 'userId, file, and category are required' },
        { status: 400 }
      );
    }

    // Validate category
    const validCategories = ['avatar', 'video', 'image', 'audio', 'document'];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: 'Invalid category. Must be one of: ' + validCategories.join(', ') },
        { status: 400 }
      );
    }

    // Parse metadata if provided
    let parsedMetadata = {};
    if (metadata) {
      try {
        parsedMetadata = JSON.parse(metadata);
      } catch (error) {
        console.warn('Invalid metadata JSON, using empty object:', error);
      }
    }

    const upload = {
      file,
      category: category as 'avatar' | 'video' | 'image' | 'audio' | 'document',
      metadata: parsedMetadata
    };

    const result = await userStorageService.uploadUserAsset(userId, upload);

    if (result.success) {
      return NextResponse.json({
        success: true,
        url: result.url,
        message: 'Asset uploaded successfully'
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Upload failed' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error uploading user asset:', error);
    return NextResponse.json(
      { 
        error: 'Failed to upload user asset',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const assetName = searchParams.get('assetName');

    if (!userId || !assetName) {
      return NextResponse.json(
        { error: 'userId and assetName are required' },
        { status: 400 }
      );
    }

    const result = await userStorageService.deleteUserAsset(userId, assetName);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Asset deleted successfully'
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Delete failed' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error deleting user asset:', error);
    return NextResponse.json(
      { 
        error: 'Failed to delete user asset',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
