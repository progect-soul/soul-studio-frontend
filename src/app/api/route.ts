import { NextResponse } from 'next/server';

// Root endpoint
export async function GET() {
  return NextResponse.json({ 
    message: "Multi-Agent Video System API (Real Generation)",
    version: "1.0.0",
    description: "AI powered video creation platform with real video generation capabilities"
  });
}
