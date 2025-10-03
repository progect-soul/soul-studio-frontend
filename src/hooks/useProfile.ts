'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/utils/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { apiGet } from '@/utils/api';
import { useToast } from '@/components/ui/use-toast';

interface UserAsset {
  url: string;
  name: string;
  path: string;
  type: string;
  createdAt?: string;
}

export function useProfile() {
  const [assets, setAssets] = useState<UserAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [profile, setProfile] = useState<{ avatar_url?: string | null; display_name?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const fetchUserAssets = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<{ items: UserAsset[] }>(`gcs-user-assets?userId=${user.id}`);
      setAssets(data.items || []);
    } catch (err) {
      setError('Failed to load user assets.');
      toast({ title: 'Error', description: 'Failed to load user assets.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (user) {
      fetchUserAssets();
      setProfile({
        avatar_url: user.user_metadata?.avatar_url,
        display_name: user.user_metadata?.display_name || user.email?.split('@')[0] || 'User',
      });
    } else {
      setLoading(false);
    }
  }, [user, fetchUserAssets]);

  const handleMediaUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.[0] || !user) {
      toast({ title: 'Error', description: 'No file selected or not logged in.', variant: 'destructive' });
      return;
    }
    const file = event.target.files[0];
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', user.id);
    try {
      const endpoint = file.type.startsWith('video/') ? '/api/upload-video' : '/api/upload-avatar'; // Adjust if separate image upload needed
      const response = await fetch(endpoint, { method: 'POST', body: formData });
      if (!response.ok) throw new Error((await response.json()).error || 'Upload failed');
      const { success, error } = await response.json();
      if (!success) throw new Error(error || 'Upload failed');
      toast({ title: 'Success', description: 'Media uploaded.' });
      fetchUserAssets();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      if (mediaInputRef.current) mediaInputRef.current.value = '';
    }
  };

  const handleDelete = async (assetToDelete: UserAsset) => {
    const originalAssets = assets;
    setAssets((prev) => prev.filter((a) => a.path !== assetToDelete.path));

    try {
      const res = await fetch(`/api/gcs-user-assets?path=${encodeURIComponent(assetToDelete.path)}`, { method: 'DELETE' });
      if (!res.ok) {
        setAssets(originalAssets);
        toast({ title: 'Error', description: `Delete failed: ${await res.text()}`, variant: 'destructive' });
        return;
      }
      toast({ title: 'Deleted', description: 'Asset deleted.' });
    } catch (err) {
      setAssets(originalAssets);
      toast({ title: 'Error', description: 'Delete failed.', variant: 'destructive' });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSelectedFile(file || null);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile || !user) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('userId', user.id);
      const response = await fetch('/api/upload-avatar', { method: 'POST', body: formData });
      if (!response.ok) throw new Error((await response.json()).error || 'Upload failed');
      const { success, publicUrl, error } = await response.json();
      if (!success) throw new Error(error || 'Upload failed');
      setProfile((prev) => ({ ...prev, avatar_url: publicUrl }));
      await supabase.auth.refreshSession();
      toast({ title: 'Success', description: 'Avatar updated.' });
      setIsAvatarDialogOpen(false);
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();
  const triggerMediaInput = () => mediaInputRef.current?.click();

  return {
    assets,
    loading,
    profile,
    error,
    selectedFile,
    uploading,
    previewUrl,
    isAvatarDialogOpen,
    fileInputRef,
    mediaInputRef,
    fetchUserAssets,
    handleMediaUpload,
    handleDelete,
    handleFileChange,
    handleAvatarUpload,
    triggerFileInput,
    triggerMediaInput,
    setIsAvatarDialogOpen,
    setPreviewUrl,
    setSelectedFile,
    user
  };
}