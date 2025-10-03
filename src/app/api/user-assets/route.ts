import { NextResponse } from 'next/server';
import { readdir, stat } from 'fs/promises';
import { join, extname, relative } from 'path';
import { existsSync } from 'fs';

// Interface definitions
interface MediaAsset {
  type: string;
  local_path: string;
  source: string;
  timestamp: string;
  url?: string;
  title?: string;
  description?: string;
  error?: string;
}

interface ErrorItem {
  task: string;
  error: string;
}

interface MediaAssetRegistry {
  gathered: MediaAsset[];
  generated: MediaAsset[];
  processed: MediaAsset[];
  audio: MediaAsset[];
  organized: MediaAsset[];
  errors: ErrorItem[];
}

// Utility function to get file type from extension
function getFileType(filename: string): string {
  const ext = extname(filename).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'].includes(ext)) return 'image';
  if (['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm'].includes(ext)) return 'video';
  if (['.mp3', '.wav', '.aac', '.ogg', '.flac'].includes(ext)) return 'audio';
  return 'unknown';
}

// Utility function to scan directory recursively
async function scanDirectory(dirPath: string, baseUrl: string = '/assets'): Promise<MediaAsset[]> {
  const assets: MediaAsset[] = [];

  try {
    if (!existsSync(dirPath)) {
      return assets;
    }

    const entries = await readdir(dirPath);

    for (const entry of entries) {
      const fullPath = join(dirPath, entry);
      const stats = await stat(fullPath);

      if (stats.isDirectory()) {
        // Recursively scan subdirectories
        const subAssets = await scanDirectory(fullPath, baseUrl);
        assets.push(...subAssets);
      } else if (stats.isFile()) {
        const fileType = getFileType(entry);
        if (fileType !== 'unknown') {
          // Create relative path for URL - ensure it's relative to project root
          const projectRoot = process.cwd().endsWith('magic-ui-frontend')
            ? join(process.cwd(), '..')
            : process.cwd();

          // Get the path relative to the project root
          let relativePath = relative(projectRoot, fullPath);

          // Handle Windows paths and ensure forward slashes
          relativePath = relativePath.replace(/\\/g, '/');

          // Remove any leading slashes
          relativePath = relativePath.replace(/^\/+/, '');

          // Generate optimized URL for images, regular URL for other assets
          const url = fileType === 'image'
            ? `/api/assets/optimize/${relativePath}?w=400&h=300&q=75&f=webp`
            : `/api/assets/${relativePath}`;

          // Also provide fallback URL for images
          const fallbackUrl = `/api/assets/${relativePath}`;

          const asset: MediaAsset = {
            type: fileType,
            local_path: relativePath,
            source: dirPath.includes('downloaded') ? 'pexels' :
              dirPath.includes('generated') ? 'ai-generated' :
                dirPath.includes('assets') ? 'stock' : 'processed',
            timestamp: stats.mtime.toISOString(),
            url: url,
            title: entry.replace(extname(entry), ''),
            description: `${fileType.charAt(0).toUpperCase() + fileType.slice(1)} asset from ${dirPath.includes('downloaded') ? 'stock media' : dirPath.includes('generated') ? 'AI generation' : 'content processing'}`
          };

          assets.push(asset);
        }
      }
    }
  } catch (error) {
    console.error(`Error scanning directory ${dirPath}:`, error);
  }

  return assets;
}

export async function GET() {
  try {
    console.log('Fetching real media assets...');

    // Define paths to scan for media assets
    const projectRoot = process.cwd().endsWith('magic-ui-frontend')
      ? join(process.cwd(), '..')
      : process.cwd();



    const assetPaths = [
      join(projectRoot, 'assets', 'downloaded'),  // Stock media
      join(projectRoot, 'assets', 'generated'),   // AI generated
      join(projectRoot, 'content', 'images'),     // Generated images
      join(projectRoot, 'content', 'audio'),      // Generated audio
      join(projectRoot, 'content', 'videos'),     // Generated videos
    ];

    // Initialize media asset registry
    const mediaAssets: MediaAssetRegistry = {
      gathered: [],
      generated: [],
      processed: [],
      audio: [],
      organized: [],
      errors: []
    };

    // Scan each directory
    for (const assetPath of assetPaths) {
      try {
        const assets = await scanDirectory(assetPath);

        // Categorize assets based on path
        assets.forEach(asset => {
          if (asset.local_path.includes('downloaded')) {
            mediaAssets.gathered.push(asset);
          } else if (asset.local_path.includes('generated') || asset.local_path.includes('imagen4')) {
            mediaAssets.generated.push(asset);
          } else if (asset.type === 'audio') {
            mediaAssets.audio.push(asset);
          } else if (asset.local_path.includes('content')) {
            mediaAssets.processed.push(asset);
          } else {
            mediaAssets.organized.push(asset);
          }
        });
      } catch (error) {
        mediaAssets.errors.push({
          task: `scan_directory_${assetPath}`,
          error: error instanceof Error ? error.message : 'Unknown error scanning directory'
        });
      }
    }

    console.log(`Found ${mediaAssets.gathered.length + mediaAssets.generated.length + mediaAssets.processed.length + mediaAssets.audio.length + mediaAssets.organized.length} total assets`);

    // Return the structured media assets
    return NextResponse.json({
      mediaAssets,
      summary: {
        total_assets: mediaAssets.gathered.length + mediaAssets.generated.length + mediaAssets.processed.length + mediaAssets.audio.length + mediaAssets.organized.length,
        gathered: mediaAssets.gathered.length,
        generated: mediaAssets.generated.length,
        processed: mediaAssets.processed.length,
        audio: mediaAssets.audio.length,
        organized: mediaAssets.organized.length,
        errors: mediaAssets.errors.length
      }
    });

  } catch (error) {
    console.error('User Assets API error:', error);
    return NextResponse.json({
      error: 'Failed to fetch user assets',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
