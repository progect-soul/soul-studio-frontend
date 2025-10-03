'use client';

import React, { useState } from 'react';
import { useUserStorage } from '@/hooks/useUserStorage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export function UserStorageExample() {
  const {
    userContext,
    loading,
    error,
    stats,
    refreshUserContext,
    uploadAsset,
    deleteAsset,
    updateProfile,
    syncWithBackend
  } = useUserStorage();

  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [profileUpdates, setProfileUpdates] = useState({
    display_name: '',
    preferences: {
      defaultVideoTone: '',
      defaultVideoDuration: '',
      notificationsEnabled: true
    }
  });

  const handleFileUpload = async (category: 'avatar' | 'video' | 'image' | 'audio' | 'document') => {
    if (!selectedFile) {
      toast({ title: 'Error', description: 'Please select a file first', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const result = await uploadAsset({
        file: selectedFile,
        category,
        metadata: {
          uploadedBy: 'user_storage_example',
          timestamp: new Date().toISOString()
        }
      });

      if (result.success) {
        toast({ title: 'Success', description: 'File uploaded successfully' });
        setSelectedFile(null);
      } else {
        toast({ title: 'Error', description: result.error || 'Upload failed', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Upload failed', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      const updates: any = {};
      
      if (profileUpdates.display_name) {
        updates.display_name = profileUpdates.display_name;
      }
      
      if (profileUpdates.preferences.defaultVideoTone) {
        updates.preferences = {
          ...userContext?.profile?.preferences,
          defaultVideoTone: profileUpdates.preferences.defaultVideoTone
        };
      }
      
      if (profileUpdates.preferences.defaultVideoDuration) {
        updates.preferences = {
          ...updates.preferences,
          ...userContext?.profile?.preferences,
          defaultVideoDuration: profileUpdates.preferences.defaultVideoDuration
        };
      }

      const result = await updateProfile(updates);
      
      if (result.success) {
        toast({ title: 'Success', description: 'Profile updated successfully' });
        setProfileUpdates({
          display_name: '',
          preferences: {
            defaultVideoTone: '',
            defaultVideoDuration: '',
            notificationsEnabled: true
          }
        });
      } else {
        toast({ title: 'Error', description: result.error || 'Update failed', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Update failed', variant: 'destructive' });
    }
  };

  const handleSyncWithBackend = async () => {
    try {
      await syncWithBackend('example-session-id', 'soul_studio_app');
      toast({ title: 'Success', description: 'Synced with backend agents' });
    } catch (err) {
      toast({ title: 'Error', description: 'Sync failed', variant: 'destructive' });
    }
  };

  if (loading) {
    return <div className="p-4">Loading user storage data...</div>;
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="text-red-600">Error: {error}</div>
        <Button onClick={refreshUserContext} className="mt-2">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <h2 className="text-2xl font-bold">User Storage Integration Example</h2>
      
      {/* User Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
          <CardDescription>Current user profile information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {userContext?.profile ? (
            <div className="space-y-2">
              <div><strong>Display Name:</strong> {userContext.profile.display_name || 'Not set'}</div>
              <div><strong>Email:</strong> {userContext.profile.email || 'Not set'}</div>
              <div><strong>Avatar:</strong> {userContext.profile.avatar_url ? 'Set' : 'Not set'}</div>
              <div><strong>Profile Complete:</strong> {stats?.profileComplete ? 'Yes' : 'No'}</div>
              <div><strong>Last Login:</strong> {userContext.profile.last_login_at || 'Unknown'}</div>
            </div>
          ) : (
            <div>No profile data available</div>
          )}
        </CardContent>
      </Card>

      {/* Storage Stats Section */}
      <Card>
        <CardHeader>
          <CardTitle>Storage Statistics</CardTitle>
          <CardDescription>User storage usage and statistics</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {stats ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Total Assets</Label>
                <div className="text-2xl font-bold">{stats.totalAssets}</div>
              </div>
              <div>
                <Label>Storage Used</Label>
                <div className="text-2xl font-bold">
                  {(stats.storageUsed / 1024 / 1024).toFixed(2)} MB
                </div>
              </div>
              <div>
                <Label>Last Activity</Label>
                <div className="text-sm">{new Date(stats.lastActivity).toLocaleString()}</div>
              </div>
              <div>
                <Label>Profile Complete</Label>
                <Badge variant={stats.profileComplete ? 'default' : 'secondary'}>
                  {stats.profileComplete ? 'Complete' : 'Incomplete'}
                </Badge>
              </div>
            </div>
          ) : (
            <div>No storage statistics available</div>
          )}
        </CardContent>
      </Card>

      {/* User Assets Section */}
      <Card>
        <CardHeader>
          <CardTitle>User Assets</CardTitle>
          <CardDescription>Files and media uploaded by the user</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Total Assets: {userContext?.assets.length || 0}</Label>
            {userContext?.assets && userContext.assets.length > 0 ? (
              <div className="space-y-2">
                {userContext.assets.map((asset, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium">{asset.name}</div>
                      <div className="text-sm text-gray-500">
                        {asset.type} • {(asset.size || 0) / 1024} KB
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteAsset(asset.name)}
                    >
                      Delete
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div>No assets found</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* File Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
          <CardDescription>Upload files to user storage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="file-input">Select File</Label>
            <Input
              id="file-input"
              type="file"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="mt-1"
            />
          </div>
          
          {selectedFile && (
            <div className="space-y-2">
              <div className="text-sm">
                <strong>Selected:</strong> {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
              </div>
              <div className="flex space-x-2">
                <Button
                  onClick={() => handleFileUpload('image')}
                  disabled={uploading}
                  size="sm"
                >
                  Upload as Image
                </Button>
                <Button
                  onClick={() => handleFileUpload('video')}
                  disabled={uploading}
                  size="sm"
                >
                  Upload as Video
                </Button>
                <Button
                  onClick={() => handleFileUpload('audio')}
                  disabled={uploading}
                  size="sm"
                >
                  Upload as Audio
                </Button>
                <Button
                  onClick={() => handleFileUpload('document')}
                  disabled={uploading}
                  size="sm"
                >
                  Upload as Document
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Profile Update Section */}
      <Card>
        <CardHeader>
          <CardTitle>Update Profile</CardTitle>
          <CardDescription>Update user profile information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={profileUpdates.display_name}
              onChange={(e) => setProfileUpdates(prev => ({
                ...prev,
                display_name: e.target.value
              }))}
              placeholder="Enter display name"
            />
          </div>
          
          <div>
            <Label htmlFor="video-tone">Default Video Tone</Label>
            <Input
              id="video-tone"
              value={profileUpdates.preferences.defaultVideoTone}
              onChange={(e) => setProfileUpdates(prev => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  defaultVideoTone: e.target.value
                }
              }))}
              placeholder="e.g., informative, creative, professional"
            />
          </div>
          
          <div>
            <Label htmlFor="video-duration">Default Video Duration</Label>
            <Input
              id="video-duration"
              value={profileUpdates.preferences.defaultVideoDuration}
              onChange={(e) => setProfileUpdates(prev => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  defaultVideoDuration: e.target.value
                }
              }))}
              placeholder="e.g., 5, 10, 30"
            />
          </div>
          
          <Button onClick={handleProfileUpdate}>
            Update Profile
          </Button>
        </CardContent>
      </Card>

      {/* Backend Sync Section */}
      <Card>
        <CardHeader>
          <CardTitle>Backend Integration</CardTitle>
          <CardDescription>Sync user data with backend agents</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSyncWithBackend}>
            Sync with Backend Agents
          </Button>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex space-x-2">
        <Button onClick={refreshUserContext}>
          Refresh Data
        </Button>
      </div>
    </div>
  );
}
