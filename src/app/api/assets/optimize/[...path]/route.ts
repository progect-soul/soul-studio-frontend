import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import sharp from 'sharp';

// MIME type mapping
const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.webp': 'image/webp',
};

function getMimeType(filename: string): string {
  const ext = '.' + filename.split('.').pop()?.toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const { searchParams } = new URL(request.url);
    
    if (!path || path.length === 0) {
      return NextResponse.json({ error: 'Path not provided' }, { status: 400 });
    }

    // Get optimization parameters
    const width = parseInt(searchParams.get('w') || '800');
    const height = parseInt(searchParams.get('h') || '600');
    const quality = parseInt(searchParams.get('q') || '75');
    const format = searchParams.get('f') || 'webp';

    // Construct the file path
    const relativePath = path.join('/');
    const projectRoot = process.cwd().endsWith('magic-ui-frontend') 
      ? join(process.cwd(), '..')
      : process.cwd();
    const fullPath = join(projectRoot, relativePath);

    // Security check: ensure the path is within allowed directories
    const allowedPaths = [
      join(projectRoot, 'assets'),
      join(projectRoot, 'content'),
    ];

    const normalizedFullPath = fullPath.replace(/\\/g, '/');
    const normalizedAllowedPaths = allowedPaths.map(p => p.replace(/\\/g, '/'));
    
    const isAllowedPath = normalizedAllowedPaths.some(allowedPath => 
      normalizedFullPath.startsWith(allowedPath)
    );

    if (!isAllowedPath) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Check if file exists
    if (!existsSync(fullPath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Read and optimize the image
    const fileBuffer = await readFile(fullPath);
    const filename = path[path.length - 1];
    const originalMimeType = getMimeType(filename);

    // Only process images
    if (!originalMimeType.startsWith('image/')) {
      return NextResponse.json({ error: 'Not an image file' }, { status: 400 });
    }

    let optimizedBuffer: Buffer;
    let outputMimeType: string;

    try {
      let sharpInstance = sharp(fileBuffer)
        .resize(width, height, { 
          fit: 'inside',
          withoutEnlargement: true 
        });

      // Convert to requested format
      switch (format) {
        case 'webp':
          sharpInstance = sharpInstance.webp({ quality });
          outputMimeType = 'image/webp';
          break;
        case 'avif':
          sharpInstance = sharpInstance.avif({ quality });
          outputMimeType = 'image/avif';
          break;
        case 'jpeg':
        case 'jpg':
          sharpInstance = sharpInstance.jpeg({ quality });
          outputMimeType = 'image/jpeg';
          break;
        case 'png':
          sharpInstance = sharpInstance.png({ quality });
          outputMimeType = 'image/png';
          break;
        default:
          // Keep original format but optimize
          if (originalMimeType === 'image/jpeg') {
            sharpInstance = sharpInstance.jpeg({ quality });
          } else if (originalMimeType === 'image/png') {
            sharpInstance = sharpInstance.png({ quality });
          }
          outputMimeType = originalMimeType;
      }

      optimizedBuffer = await sharpInstance.toBuffer();
    } catch (error) {
      console.error('Image optimization error:', error);
      // Fallback to original image
      optimizedBuffer = fileBuffer;
      outputMimeType = originalMimeType;
    }

    // Return the optimized image with appropriate headers
    return new NextResponse(optimizedBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': outputMimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${filename}"`,
        'X-Optimized': 'true',
      },
    });

  } catch (error) {
    console.error('Asset optimization error:', error);
    return NextResponse.json({ 
      error: 'Failed to optimize asset',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
