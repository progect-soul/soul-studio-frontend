"use client";

import Link from "next/link";

interface ErrorProps {
  error: Error;
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <h1 className="text-4xl font-bold mb-4">500 - Something went wrong!</h1>
      <p className="mb-8">An unexpected error has occurred: {error.message}</p>
      <button
        onClick={() => reset()}
        className="px-6 py-2 bg-purple-600 rounded hover:bg-purple-700 transition mb-4"
      >
        Try Again
      </button>
      <Link href="/" className="underline text-purple-400">
        Go Home
      </Link>
    </div>
  );
}
