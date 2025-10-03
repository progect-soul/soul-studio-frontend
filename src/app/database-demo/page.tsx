"use client";

import { useState, useEffect } from 'react';
import { apiDatabaseGet, apiDatabaseSet } from '@/utils/api';

export default function DatabaseDemoPage() {
  const [data, setData] = useState<{ theme?: string }>({});
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    (async () => {
      try {
        const res = await apiDatabaseGet<{ theme?: string }>('demo-settings', '');
        setData(res || {});
      } catch (e) {
        console.error('Fetch error:', e);
        setStatus('Error fetching data');
      }
    })();
  }, []);

  const saveData = async () => {
    try {
      await apiDatabaseSet('demo-settings', { theme: 'light' }, '');
      setStatus('Saved successfully');
      setData({ theme: 'light' });
    } catch (e) {
      console.error('Save error:', e);
      setStatus('Error saving data');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Realtime DB Demo</h1>
      <p className="mb-2">Theme: {data.theme || 'none'}</p>
      <button
        onClick={saveData}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Save Light Theme
      </button>
      {status && <p className="mt-2">{status}</p>}
    </div>
  );
}
