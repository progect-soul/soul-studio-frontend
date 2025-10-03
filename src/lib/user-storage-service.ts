/**
 * Unified User Storage Service
 * 
 * This service provides a unified interface for user data management across:
 * - Supabase (authentication, profiles, metadata)
 * - GCP Storage (user files, assets)
 * - Backend agents (session state, user context)
 */

import { supabase, UserProfile } from '@/utils/supabase';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { bucket, isGCSAvailable, GCSAsset } from '@/lib/gcs';
import { StoragePaths } from '@/utils/gcs-storage';

export interface UserStorageContext {
  userId: string;
  profile: UserProfile | null;
  assets: GCSAsset[];
  sessionData?: Record<string, any>;
}

export interface UserAssetUpload {
  file: File;
  category: 'avatar' | 'video' | 'image' | 'audio' | 'document';
  metadata?: Record<string, any>;
}

export interface UserStorageStats {
  totalAssets: number;
  storageUsed: number;
  lastActivity: string;
  profileComplete: boolean;
}

export class UserStorageService {
  private static instance: UserStorageService;
  
  private constructor() {}
  
  public static getInstance(): UserStorageService {
    if (!UserStorageService.instance) {
      UserStorageService.instance = new UserStorageService();
    }
    return UserStorageService.instance;
  }

  /**
   * Get complete user storage context
   */
  async getUserContext(userId: string): Promise<UserStorageContext> {
    try {
      // Get user profile from Supabase
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching user profile:', profileError);
        throw new Error('Failed to fetch user profile');
      }

      // Get user assets from GCP Storage
      const assets = await this.getUserAssets(userId);

      return {
        userId,
        profile: profile as UserProfile | null,
        assets,
        sessionData: {} // Will be populated by backend agents
      };
    } catch (error) {
      console.error('Error getting user context:', error);
      throw error;
    }
  }

  /**
   * Get user assets from GCP Storage
   */
  async getUserAssets(userId: string): Promise<GCSAsset[]> {
    if (!isGCSAvailable()) {
      console.warn('GCS not available, returning empty assets list');
      return [];
    }

    try {
      const userPrefix = `users/${userId}/`;
      const [files] = await bucket.getFiles({ prefix: userPrefix });

      return (files || []).map((file: any) => {
        const contentType = file.metadata?.contentType || '';
        const bucketName = (bucket as unknown as { name?: string }).name || 
                          process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 
                          process.env.NEXT_PUBLIC_GCS_BUCKET_NAME ||
                          process.env.GCS_BUCKET_NAME;

        return {
          name: file.name,
          url: `https://storage.googleapis.com/${bucketName}/${encodeURIComponent(file.name)}`,
          contentType,
          size: file.metadata?.size ? Number(file.metadata.size) : undefined,
          updated: file.metadata?.updated,
          type: this.getAssetType(contentType),
        } as GCSAsset;
      });
    } catch (error) {
      console.error('Error fetching user assets:', error);
      return [];
    }
  }

  /**
   * Upload user asset to GCP Storage
   */
  async uploadUserAsset(
    userId: string, 
    upload: UserAssetUpload
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    if (!isGCSAvailable()) {
      return { success: false, error: 'GCS not available' };
    }

    try {
      const fileExt = upload.file.name.split('.').pop();
      const fileName = `${upload.category}_${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = StoragePaths.user(userId, fileName, upload.category);

      // Convert File to Buffer
      const arrayBuffer = await upload.file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Upload to GCP Storage
      const gcsFile = bucket.file(filePath);
      await gcsFile.save(buffer, {
        metadata: {
          contentType: upload.file.type,
          metadata: {
            originalName: upload.file.name,
            uploadedAt: new Date().toISOString(),
            userId: userId,
            category: upload.category,
            ...upload.metadata
          },
        },
      });

      const bucketName = (bucket as unknown as { name?: string }).name || 
                        process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 
                        process.env.NEXT_PUBLIC_GCS_BUCKET_NAME ||
                        process.env.GCS_BUCKET_NAME;

      const publicUrl = `https://storage.googleapis.com/${bucketName}/${filePath}`;

      return { success: true, url: publicUrl };
    } catch (error) {
      console.error('Error uploading user asset:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Upload failed' 
      };
    }
  }

  /**
   * Update user profile in Supabase
   */
  async updateUserProfile(
    userId: string, 
    updates: Partial<UserProfile>
  ): Promise<{ success: boolean; profile?: UserProfile; error?: string }> {
    try {
      const { data, error } = await supabaseAdmin
        .from('user_profiles')
        .update({
          ...updates,
          last_login_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating user profile:', error);
        return { success: false, error: error.message };
      }

      return { success: true, profile: data as UserProfile };
    } catch (error) {
      console.error('Error updating user profile:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Update failed' 
      };
    }
  }

  /**
   * Get user storage statistics
   */
  async getUserStorageStats(userId: string): Promise<UserStorageStats> {
    try {
      const assets = await this.getUserAssets(userId);
      const { data: profile } = await supabaseAdmin
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      const totalAssets = assets.length;
      const storageUsed = assets.reduce((total, asset) => total + (asset.size || 0), 0);
      const lastActivity = profile?.last_login_at || new Date().toISOString();
      const profileComplete = !!(profile?.display_name && profile?.email);

      return {
        totalAssets,
        storageUsed,
        lastActivity,
        profileComplete
      };
    } catch (error) {
      console.error('Error getting user storage stats:', error);
      return {
        totalAssets: 0,
        storageUsed: 0,
        lastActivity: new Date().toISOString(),
        profileComplete: false
      };
    }
  }

  /**
   * Delete user asset
   */
  async deleteUserAsset(userId: string, assetName: string): Promise<{ success: boolean; error?: string }> {
    if (!isGCSAvailable()) {
      return { success: false, error: 'GCS not available' };
    }

    try {
      // Verify the asset belongs to the user
      if (!assetName.startsWith(`users/${userId}/`)) {
        return { success: false, error: 'Asset does not belong to user' };
      }

      const gcsFile = bucket.file(assetName);
      await gcsFile.delete();

      return { success: true };
    } catch (error) {
      console.error('Error deleting user asset:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Delete failed' 
      };
    }
  }

  /**
   * Sync user data with backend agents
   */
  async syncWithBackendAgents(userId: string, sessionId: string): Promise<void> {
    try {
      const userContext = await this.getUserContext(userId);
      
      // This would typically send user context to backend agents
      // For now, we'll just log the context
      console.log('Syncing user context with backend agents:', {
        userId,
        sessionId,
        profile: userContext.profile,
        assetCount: userContext.assets.length
      });

      // TODO: Implement actual backend sync
      // This could involve:
      // 1. Sending user context to ADK session service
      // 2. Updating session state with user preferences
      // 3. Notifying agents of user profile changes
    } catch (error) {
      console.error('Error syncing with backend agents:', error);
    }
  }

  /**
   * Helper method to determine asset type from content type
   */
  private getAssetType(contentType: string): 'image' | 'audio' | 'video' | 'other' {
    if (contentType.startsWith('image/')) return 'image';
    if (contentType.startsWith('audio/')) return 'audio';
    if (contentType.startsWith('video/')) return 'video';
    return 'other';
  }
}

// Export singleton instance
export const userStorageService = UserStorageService.getInstance();
