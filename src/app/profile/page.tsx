'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Upload, Download, Trash2, Video, Image as ImageIcon, Loader2, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useProfile } from '@/hooks/useProfile';

export default function ProfilePage() {
  const {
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
  } = useProfile();

  return (
    <div className="container mx-auto py-8 px-4">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="mb-8 bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700 shadow-xl">
          <CardHeader className="flex flex-col md:flex-row items-center gap-6 p-6">
            <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
              <DialogTrigger asChild>
                <div className="relative group cursor-pointer" onClick={triggerFileInput}>
                  <Avatar className="w-24 h-24 ring-4 ring-gray-700">
                    <AvatarImage src={profile?.avatar_url || ''} alt="Profile" className="object-cover" />
                    <AvatarFallback className="bg-gray-700 text-white text-2xl">
                      {profile?.display_name?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white" size={24} />
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] bg-gray-900 border-gray-700">
                <DialogHeader>
                  <DialogTitle className="text-white">Update Avatar</DialogTitle>
                  <DialogDescription className="text-gray-400">Choose a new profile picture</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="flex flex-col items-center gap-4">
                    {previewUrl ? (
                      <div className="relative">
                        <img src={previewUrl} alt="Preview" className="w-32 h-32 rounded-full object-cover border-2 border-blue-500" />
                        <Button size="sm" variant="outline" className="absolute -top-2 -right-2 rounded-full bg-gray-800 border-gray-600" onClick={() => { setPreviewUrl(null); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-32 h-32 rounded-full bg-gray-800 border-2 border-dashed border-gray-600 flex items-center justify-center cursor-pointer" onClick={triggerFileInput}>
                        <ImageIcon className="text-gray-500" size={32} />
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
                    <Button onClick={triggerFileInput} variant="outline" className="w-full border-gray-600 text-white hover:bg-gray-800">Choose Image</Button>
                    <Button onClick={handleAvatarUpload} disabled={!selectedFile || uploading} className="w-full bg-blue-600 hover:bg-blue-700">
                      {uploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Uploading...</> : <><Upload className="mr-2 h-4 w-4" />Upload Avatar</>}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <div className="flex-1 text-center md:text-left">
              <CardTitle className="text-2xl text-white">{profile?.display_name || 'Your Profile'}</CardTitle>
              <CardDescription className="text-gray-300 mt-1">{user?.email}</CardDescription>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
        <Card className="bg-gray-900 border-gray-800 shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-xl text-white flex items-center gap-2"><Video className="text-blue-500" />Your Media</CardTitle>
              <CardDescription className="text-gray-400">Manage your uploaded videos and images</CardDescription>
            </div>
            <Button onClick={triggerMediaInput} className="bg-blue-600 hover:bg-blue-700 transition-colors"><Upload className="mr-2 h-4 w-4" />Upload Media</Button>
            <input type="file" ref={mediaInputRef} accept="video/*,image/*" onChange={handleMediaUpload} className="hidden" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
            ) : error ? (
              <div className="p-4 text-red-400 text-center bg-red-900/20 rounded-lg">{error}</div>
            ) : assets.length === 0 ? (
              <div className="text-center py-12">
                <Video className="mx-auto h-12 w-12 text-gray-500" />
                <h3 className="mt-2 text-lg font-medium text-white">No media found</h3>
                <p className="mt-1 text-gray-400">Get started by uploading a video or image.</p>
                <div className="mt-6"><Button onClick={triggerMediaInput} className="bg-blue-600 hover:bg-blue-700"><Upload className="mr-2 h-4 w-4" />Upload your first media</Button></div>
              </div>
            ) : (
              <ScrollArea className="h-[500px] pr-4">
                <AnimatePresence>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {assets.map((asset) => (
                      <motion.div key={asset.path} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }} className="rounded-xl border border-gray-800 bg-gray-800/50 hover:bg-gray-800/70 transition-all duration-300 overflow-hidden group">
                        <div className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="mt-1">{asset.type.startsWith('video') ? <Video className="text-blue-500" size={20} /> : <ImageIcon className="text-green-500" size={20} />}</div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-white truncate">{asset.name}</h3>
                              {asset.createdAt && <p className="text-xs text-gray-400 mt-1">{new Date(asset.createdAt).toLocaleDateString()}</p>}
                            </div>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <a href={asset.url} download target="_blank" rel="noopener noreferrer" className="flex-1"><Button variant="outline" className="w-full border-gray-700 text-white hover:bg-gray-700"><Download className="mr-2 h-4 w-4" />Download</Button></a>
                            <Button variant="destructive" size="icon" onClick={() => handleDelete(asset)} className="bg-red-900/50 hover:bg-red-900 border border-red-800"><Trash2 size={16} /></Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </AnimatePresence>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}