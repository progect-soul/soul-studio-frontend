import { NextRequest, NextResponse } from 'next/server';
import { Storage } from '@google-cloud/storage';

// Initialize Google Cloud Storage
const storage = new Storage({
  projectId: process.env.NEXT_PUBLIC_GCP_PROJECT_ID || 'gemini-423800',
  keyFilename:
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    '/home/monster/frontend-backend/modular-buffer-470805-d3.json',
});

const bucket = storage.bucket(process.env.NEXT_PUBLIC_GCS_BUCKET_NAME || 'video-generation-agent-storage-578267602');

export async function POST(request: NextRequest) {
  try {
    const { operation, ...params } = await request.json();

    switch (operation) {
      case 'upload':
        return await handleUpload(params);
      case 'list':
        return await handleList(params);
      case 'delete':
        return await handleDelete(params);
      case 'getMetadata':
        return await handleGetMetadata(params);
      case 'getDownloadURL':
        return await handleGetDownloadURL(params);
      default:
        return NextResponse.json({ error: 'Invalid operation' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Storage test error:', error);
    return NextResponse.json(
      { 
        error: 'Storage operation failed',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

async function handleUpload(params: any) {
  const { fileName, content, filePath } = params;
  
  if (!fileName || !content || !filePath) {
    return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
  }

  try {
    const gcsFile = bucket.file(filePath);
    
    // Convert base64 content to buffer
    const buffer = Buffer.from(content, 'utf-8');
    
    await gcsFile.save(buffer, {
      metadata: {
        contentType: 'text/plain',
        metadata: {
          originalName: fileName,
          uploadedAt: new Date().toISOString(),
          testFile: 'true',
        },
      },
    });

    // Make the file publicly readable
    await gcsFile.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    return NextResponse.json({
      success: true,
      fullPath: filePath,
      publicUrl: publicUrl,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
    });
  }
}

async function handleList(params: any) {
  const { prefix, maxResults } = params;

  try {
    const [files] = await bucket.getFiles({
      prefix: prefix || '',
      maxResults: maxResults || 100,
    });

    const items = files.map(file => ({
      name: file.name,
      size: parseInt(String(file.metadata.size || '0')),
      updated: file.metadata.updated,
      contentType: file.metadata.contentType || 'application/octet-stream',
      publicUrl: `https://storage.googleapis.com/${bucket.name}/${file.name}`,
    }));

    return NextResponse.json({
      items,
      prefixes: [], // GCS doesn't return prefixes in the same way
    });
  } catch (error: any) {
    throw new Error(`Failed to list files: ${error.message}`);
  }
}

async function handleDelete(params: any) {
  const { filePath, ignoreNotFound } = params;

  if (!filePath) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 });
  }

  try {
    const file = bucket.file(filePath);
    await file.delete({ ignoreNotFound: ignoreNotFound || false });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (ignoreNotFound && error.code === 404) {
      return NextResponse.json({ success: true });
    }
    throw new Error(`Failed to delete file: ${error.message}`);
  }
}

async function handleGetMetadata(params: any) {
  const { filePath } = params;

  if (!filePath) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 });
  }

  try {
    const file = bucket.file(filePath);
    const [metadata] = await file.getMetadata();

    return NextResponse.json({
      name: metadata.name,
      size: parseInt(String(metadata.size || '0')),
      type: metadata.contentType || 'application/octet-stream',
      updated: metadata.updated,
      etag: metadata.etag,
    });
  } catch (error: any) {
    throw new Error(`Failed to get metadata: ${error.message}`);
  }
}

async function handleGetDownloadURL(params: any) {
  const { filePath } = params;

  if (!filePath) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 });
  }

  try {
    // For public files, we can use the direct URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;
    return NextResponse.json({ url: publicUrl });
  } catch (error: any) {
    throw new Error(`Failed to get download URL: ${error.message}`);
  }
}
