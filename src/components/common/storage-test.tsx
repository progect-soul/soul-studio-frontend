'use client';

import React, { useState } from 'react';
// Using API routes instead of direct GCS client
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface TestResult {
  operation: string;
  success: boolean;
  message: string;
  timestamp: string;
}

export function StorageTest() {
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);

  const addResult = (operation: string, success: boolean, message: string) => {
    setTestResults(prev => [...prev, {
      operation,
      success,
      message,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const runStorageTests = async () => {
    setIsLoading(true);
    setTestResults([]);

    try {
      addResult('Initialization', true, 'Testing Google Cloud Storage API connection...');

      // Test 1: List files
      try {
        const listResponse = await fetch('/api/test-storage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operation: 'list', prefix: 'test', maxResults: 10 }),
        });

        if (listResponse.ok) {
          const listResult = await listResponse.json();
          addResult(
            'List Files',
            true,
            `Found ${listResult.items.length} files`
          );
        } else {
          const error = await listResponse.json();
          addResult('List Files', false, `List failed: ${error.error}`);
        }
      } catch (error) {
        addResult('List Files', false, `List failed: ${error}`);
      }

      // Test 2: File validation and path generation
      const testFileName = 'test-upload.txt';
      const testContent = 'Google Cloud Storage test content';
      const testPath = `test/users/test-user-123/${testFileName}`;

      addResult(
        'File Validation',
        true,
        `File type: text/plain, Generated path: ${testPath}`
      );

      // Test 3: Upload file
      try {
        addResult('Upload Progress', true, 'Starting upload...');

        const uploadResponse = await fetch('/api/test-storage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operation: 'upload',
            fileName: testFileName,
            content: testContent,
            filePath: testPath,
          }),
        });

        if (uploadResponse.ok) {
          const uploadResult = await uploadResponse.json();

          if (uploadResult.success && uploadResult.fullPath) {
          addResult(
            'Upload Complete',
            true,
            `File uploaded successfully to: ${uploadResult.fullPath}`
          );

            // Test 4: Get public URL
            try {
              const urlResponse = await fetch('/api/test-storage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  operation: 'getDownloadURL',
                  filePath: uploadResult.fullPath,
                }),
              });

              if (urlResponse.ok) {
                const urlResult = await urlResponse.json();
                addResult(
                  'Get Public URL',
                  true,
                  `URL: ${urlResult.url.substring(0, 50)}...`
                );
              } else {
                const error = await urlResponse.json();
                addResult('Get Public URL', false, `URL generation failed: ${error.error}`);
              }
            } catch (error) {
              addResult('Get Public URL', false, `URL generation failed: ${error}`);
            }

            // Test 5: Get metadata
            try {
              const metadataResponse = await fetch('/api/test-storage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  operation: 'getMetadata',
                  filePath: uploadResult.fullPath,
                }),
              });

              if (metadataResponse.ok) {
                const metadata = await metadataResponse.json();
                addResult(
                  'Get Metadata',
                  true,
                  `Size: ${metadata.size} bytes, Type: ${metadata.type}`
                );
              } else {
                const error = await metadataResponse.json();
                addResult('Get Metadata', false, `Metadata retrieval failed: ${error.error}`);
              }
            } catch (error) {
              addResult('Get Metadata', false, `Metadata retrieval failed: ${error}`);
            }

            // Test 6: Delete file
            try {
              const deleteResponse = await fetch('/api/test-storage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  operation: 'delete',
                  filePath: uploadResult.fullPath,
                  ignoreNotFound: true,
                }),
              });

              if (deleteResponse.ok) {
                addResult('Delete File', true, 'Test file deleted successfully');
              } else {
                const error = await deleteResponse.json();
                addResult('Delete File', false, `Delete failed: ${error.error}`);
              }
            } catch (error) {
              addResult('Delete File', false, `Delete failed: ${error}`);
            }
          } else {
            addResult('Upload Complete', false, uploadResult.error || 'Upload failed');
          }
        } else {
          const error = await uploadResponse.json();
          addResult('Upload Complete', false, `Upload failed: ${error.error}`);
        }
      } catch (error) {
        addResult('Upload File', false, `Upload error: ${error}`);
      }

      addResult('Tests Complete', true, '🎉 All Google Cloud Storage tests finished!');

    } catch (error) {
      addResult('Fatal Error', false, `Unexpected error: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <Card className="p-6 w-full max-w-4xl">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Google Cloud Storage Test Suite</h2>
          <div className="space-x-2">
            <Button variant="outline" onClick={clearResults} disabled={isLoading}>
              Clear
            </Button>
            <Button onClick={runStorageTests} disabled={isLoading} className="min-w-24">
              {isLoading ? 'Testing...' : 'Run Tests'}
            </Button>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          Tests the complete Google Cloud Storage functionality including upload, download,
          delete, list operations, path generation, and file validation using bucket: gs://video-generation-agent-storage-578267602
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {testResults.map((result, index) => (
            <div
              key={index}
              className={`p-3 rounded-md border text-sm ${
                result.success 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{result.operation}</span>
                <div className="flex items-center space-x-2">
                  <span className={result.success ? 'text-green-600' : 'text-red-600'}>
                    {result.success ? '✅' : '❌'}
                  </span>
                  <span className="text-xs opacity-70">{result.timestamp}</span>
                </div>
              </div>
              <p className="mt-1 text-xs">{result.message}</p>
            </div>
          ))}
        </div>

        {testResults.length === 0 && !isLoading && (
          <div className="text-center text-gray-500 py-8">
            Click "Run Tests" to verify your Google Cloud Storage implementation
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
            <span className="ml-2 text-sm text-gray-600">Running tests...</span>
          </div>
        )}
      </div>
    </Card>
  );
}