"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DebugAuthPage() {
  const [status, setStatus] = useState<string>('Initializing...');
  const [logs, setLogs] = useState<string[]>([]);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);

  const addLog = (message: string) => {
    console.log(message);
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testSupabaseConnection = async () => {
    addLog('Testing Supabase connection...');
    try {
      const { data, error } = await supabase.from('user_profiles').select('count').limit(1);
      if (error) {
        addLog(`Supabase connection error: ${error.message}`);
        setSupabaseConnected(false);
      } else {
        addLog('Supabase connection successful');
        setSupabaseConnected(true);
      }
    } catch (err) {
      addLog(`Supabase connection failed: ${err}`);
      setSupabaseConnected(false);
    }
  };

  const testAuthSession = async () => {
    addLog('Testing auth session...');
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        addLog(`Auth session error: ${error.message}`);
      } else if (session) {
        addLog(`Auth session found: ${session.user.email}`);
      } else {
        addLog('No auth session found');
      }
    } catch (err) {
      addLog(`Auth session test failed: ${err}`);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  useEffect(() => {
    addLog('Debug page loaded');
    testSupabaseConnection();
    testAuthSession();
  }, []);

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Authentication Debug</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button onClick={testSupabaseConnection}>Test Supabase Connection</Button>
            <Button onClick={testAuthSession}>Test Auth Session</Button>
            <Button onClick={clearLogs} variant="outline">Clear Logs</Button>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-semibold">Connection Status:</h3>
            <p>Supabase: {supabaseConnected === null ? 'Testing...' : supabaseConnected ? '✅ Connected' : '❌ Failed'}</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">Environment Variables:</h3>
            <p>SUPABASE_URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing'}</p>
            <p>SUPABASE_ANON_KEY: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">Debug Logs:</h3>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <p className="text-gray-500">No logs yet...</p>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="text-sm font-mono">
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
