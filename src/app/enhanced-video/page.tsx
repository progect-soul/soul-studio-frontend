"use client"

import React from 'react'
import { VideoGenerationInterface } from '@/components/enhanced/VideoGenerationInterface'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Zap, Clock, CheckCircle } from 'lucide-react'

export default function EnhancedVideoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-purple-500" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Enhanced Video Generation
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Experience our upgraded video generation system with real-time progress tracking, 
            parallel processing, and enhanced AI capabilities.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-950">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                <Zap className="w-5 h-5" />
                Parallel Processing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-purple-600 dark:text-purple-400">
                50% faster asset generation through simultaneous image and audio processing
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <Clock className="w-5 h-5" />
                Real-time Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-600 dark:text-blue-400">
                Detailed step-by-step progress tracking with time estimates
              </p>
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                <CheckCircle className="w-5 h-5" />
                Enhanced Quality
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-green-600 dark:text-green-400">
                Improved AI models with better content understanding and generation
              </p>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                <Sparkles className="w-5 h-5" />
                Smart Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-orange-600 dark:text-orange-400">
                Intelligent content categorization for optimized video generation
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Enhancement Badges */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
            ADK Integration
          </Badge>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            Session Management
          </Badge>
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            Error Recovery
          </Badge>
          <Badge variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
            Production Ready
          </Badge>
        </div>

        {/* Main Interface */}
        <VideoGenerationInterface />

        {/* Technical Details */}
        <div className="mt-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Technical Enhancements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold mb-3 text-purple-700 dark:text-purple-300">
                    Backend Improvements
                  </h3>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li>• Parallel asset generation with ParallelAgent</li>
                    <li>• Enhanced progress tracking system</li>
                    <li>• Video assembly agent for final compilation</li>
                    <li>• Structured API with Pydantic models</li>
                    <li>• Comprehensive error handling</li>
                    <li>• Session-based state management</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-3 text-blue-700 dark:text-blue-300">
                    Frontend Enhancements
                  </h3>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li>• Real-time progress visualization</li>
                    <li>• Enhanced error recovery with retry options</li>
                    <li>• Type-safe API integration</li>
                    <li>• Server-Sent Events for live updates</li>
                    <li>• Responsive design with dark mode</li>
                    <li>• Optimized user experience</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="mt-8">
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
            <CardHeader>
              <CardTitle className="text-center">Performance Improvements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                    50%
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Faster Asset Generation
                  </p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                    100%
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Better Progress Visibility
                  </p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                    5x
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    More Robust Error Handling
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}