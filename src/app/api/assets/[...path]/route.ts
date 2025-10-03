import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// MIME type mapping
const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.avi': 'video/x-msvideo',
  '.mov': 'video/quicktime',
  '.wmv': 'video/x-ms-wmv',
  '.flv': 'video/x-flv',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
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
    
    if (!path || path.length === 0) {
      return NextResponse.json({ error: 'Path not provided' }, { status: 400 });
    }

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

    // Normalize paths for comparison (handle Windows backslashes)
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

    // Read the file
    const fileBuffer = await readFile(fullPath);
    const filename = path[path.length - 1];
    const mimeType = getMimeType(filename);

    // Return the file with appropriate headers
    return new NextResponse(fileBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${filename}"`,
        'Accept-Ranges': 'bytes',
        'Vary': 'Accept-Encoding',
      },
    });

  } catch (error) {
    console.error('Asset serving error:', error);
    return NextResponse.json({ 
      error: 'Failed to serve asset',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
