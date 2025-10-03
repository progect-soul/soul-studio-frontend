import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    // Return default settings for now
    const defaultSettings = {
      theme: 'dark',
      notifications: true,
      autoSave: true,
      language: 'en',
      timezone: 'UTC'
    };

    return NextResponse.json(defaultSettings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // For now, just return the settings that were sent
    // In a real app, you'd save these to a database
    console.log('Settings update requested:', body);
    
    return NextResponse.json(body);
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
