// This page statically renders all videos in the /videos directory using next-video
'use client';
import Video from 'next-video';
import getStarted from '/videos/get-started.mp4';
import video2 from '/videos/video2.mp4';

export default function MyVideosStaticPage() {
  return (
    <main className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">My Videos (Static)</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-zinc-900 rounded-lg shadow-md p-4 flex flex-col">
          <h2 className="font-semibold mb-2">get-started.mp4</h2>
          <Video src={getStarted} controls className="rounded w-full mb-2" />
        </div>
        <div className="bg-zinc-900 rounded-lg shadow-md p-4 flex flex-col">
          <h2 className="font-semibold mb-2">video2.mp4</h2>
          <Video src={video2} controls className="rounded w-full mb-2" />
        </div>
      </div>
    </main>
  );
}
