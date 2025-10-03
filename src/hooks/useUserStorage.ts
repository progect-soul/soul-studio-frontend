import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { userStorageService, UserStorageContext, UserAssetUpload, UserStorageStats } from '@/lib/user-storage-service';

export interface UseUserStorageReturn {
  // State
  userContext: UserStorageContext | null;
  loading: boolean;
  error: string | null;
  stats: UserStorageStats | null;
  
  // Actions
  refreshUserContext: () => Promise<void>;
  uploadAsset: (upload: UserAssetUpload) => Promise<{ success: boolean; url?: string; error?: string }>;
  deleteAsset: (assetName: string) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<any>) => Promise<{ success: boolean; error?: string }>;
  syncWithBackend: (sessionId: string, appName?: string) => Promise<void>;
}

export function useUserStorage(): UseUserStorageReturn {
  const { user } = useAuth();
  const [userContext, setUserContext] = useState<UserStorageContext | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<UserStorageStats | null>(null);

  const refreshUserContext = useCallback(async () => {
    if (!user?.id) {
      setUserContext(null);
      setStats(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const context = await userStorageService.getUserContext(user.id);
      const storageStats = await userStorageService.getUserStorageStats(user.id);
      
      setUserContext(context);
      setStats(storageStats);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load user context';
      setError(errorMessage);
      console.error('Error refreshing user context:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const uploadAsset = useCallback(async (upload: UserAssetUpload) => {
    if (!user?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const result = await userStorageService.uploadUserAsset(user.id, upload);
      
      if (result.success) {
        // Refresh user context to get updated assets
        await refreshUserContext();
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      console.error('Error uploading asset:', err);
      return { success: false, error: errorMessage };
    }
  }, [user?.id, refreshUserContext]);

  const deleteAsset = useCallback(async (assetName: string) => {
    if (!user?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const result = await userStorageService.deleteUserAsset(user.id, assetName);
      
      if (result.success) {
        // Refresh user context to get updated assets
        await refreshUserContext();
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Delete failed';
      console.error('Error deleting asset:', err);
      return { success: false, error: errorMessage };
    }
  }, [user?.id, refreshUserContext]);

  const updateProfile = useCallback(async (updates: Partial<any>) => {
    if (!user?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const result = await userStorageService.updateUserProfile(user.id, updates);
      
      if (result.success) {
        // Refresh user context to get updated profile
        await refreshUserContext();
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Update failed';
      console.error('Error updating profile:', err);
      return { success: false, error: errorMessage };
    }
  }, [user?.id, refreshUserContext]);

  const syncWithBackend = useCallback(async (sessionId: string, appName?: string) => {
    if (!user?.id) {
      return;
    }

    try {
      await userStorageService.syncWithBackendAgents(user.id, sessionId);
    } catch (err) {
      console.error('Error syncing with backend:', err);
    }
  }, [user?.id]);

  // Load user context when user changes
  useEffect(() => {
    refreshUserContext();
  }, [refreshUserContext]);

  return {
    userContext,
    loading,
    error,
    stats,
    refreshUserContext,
    uploadAsset,
    deleteAsset,
    updateProfile,
    syncWithBackend
  };
}
