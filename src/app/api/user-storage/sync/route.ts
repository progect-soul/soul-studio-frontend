import { NextRequest, NextResponse } from 'next/server';
import { userStorageService } from '@/lib/user-storage-service';
import { adkClient } from '@/lib/adk-client';

export async function POST(request: NextRequest) {
  try {
    const { userId, sessionId, appName } = await request.json();

    if (!userId || !sessionId) {
      return NextResponse.json(
        { error: 'userId and sessionId are required' },
        { status: 400 }
      );
    }

    // Get user context from storage service
    const userContext = await userStorageService.getUserContext(userId);
    
    // Sync with backend agents by updating session state
    const sessionState = {
      'user:profile': userContext.profile,
      'user:assets_count': userContext.assets.length,
      'user:storage_stats': await userStorageService.getUserStorageStats(userId),
      'user:preferences': userContext.profile?.preferences || {},
      'user:video_history': userContext.profile?.video_history || []
    };

    // Update session state in ADK
    try {
      await adkClient.updateSessionState(appName || 'soul_studio_app', userId, sessionId, sessionState);
    } catch (error) {
      console.warn('Failed to update ADK session state:', error);
      // Continue without failing the request
    }

    return NextResponse.json({
      success: true,
      userContext: {
        userId: userContext.userId,
        profile: userContext.profile,
        assetCount: userContext.assets.length,
        storageStats: await userStorageService.getUserStorageStats(userId)
      }
    });

  } catch (error) {
    console.error('Error syncing user storage with backend:', error);
    return NextResponse.json(
      { 
        error: 'Failed to sync user storage with backend',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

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

    const userContext = await userStorageService.getUserContext(userId);
    const storageStats = await userStorageService.getUserStorageStats(userId);

    return NextResponse.json({
      success: true,
      userContext,
      storageStats
    });

  } catch (error) {
    console.error('Error getting user storage context:', error);
    return NextResponse.json(
      { 
        error: 'Failed to get user storage context',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
