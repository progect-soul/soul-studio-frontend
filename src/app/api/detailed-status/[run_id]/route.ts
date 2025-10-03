import { NextResponse } from 'next/server';

import { proxyAgent, proxyResultToNextResponse } from '@/lib/server-proxy';

function generateMockStatus(runId: string) {
  const stages = [
    'initializing',
    'researching',
    'generating_script',
    'refining_script',
    'processing_scene',
    'acquiring_assets',
    'generating_speech',
    'creating_video',
    'finalizing',
    'completed',
  ];

  const currentStageIndex = Math.floor(Math.random() * stages.length);
  const currentStage = stages[currentStageIndex];
  const progress = Math.min(0.95, (currentStageIndex + 1) / stages.length + Math.random() * 0.1);

  return {
    id: `status-${runId}-${Date.now()}`,
    run_id: runId,
    status_type: currentStage,
    stage: currentStage.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
    message: getStageMessage(currentStage),
    progress,
    stage_progress: Math.random() * 0.9 + 0.1,
    timestamp: new Date().toISOString(),
    priority:
      currentStage === 'failed'
        ? 'critical'
        : currentStage === 'completed'
          ? 'low'
          : 'medium',
    estimated_completion: new Date(Date.now() + (1 - progress) * 300000).toISOString(),
    current_operation: getCurrentOperation(currentStage),
    sub_tasks: generateSubTasks(currentStage),
    metadata: {
      scene_number: Math.floor(progress * 4) + 1,
      total_scenes: 4,
      scene_description: 'Product showcase with promotional messaging and call-to-action',
      agent_type: 'video_system_orchestrator',
      processing_time: Math.floor(progress * 120000),
      assets_processed: Math.floor(progress * 15),
      total_assets: 15,
    },
    retry_count: 0,
    can_cancel: currentStage !== 'completed' && currentStage !== 'failed',
    can_retry: currentStage === 'failed',
    troubleshooting_tips:
      currentStage === 'failed'
        ? [
            'Check API key configurations',
            'Verify network connectivity',
            'Review input parameters for validity',
          ]
        : [],
  };
}

function getStageMessage(stage: string): string {
  const messages: Record<string, string> = {
    initializing: 'Setting up ADK agents and initializing video generation pipeline',
    researching: 'Research agent gathering information and context for video content',
    generating_script: 'Story agent creating script and narrative structure from research data',
    refining_script: 'Optimizing script for video format and timing constraints',
    processing_scene: 'Breaking down script into individual scenes for asset sourcing',
    acquiring_assets: 'Asset sourcing agent finding visual content from stock media providers',
    generating_speech: 'Audio agent converting script to speech using text-to-speech services',
    creating_video: 'Video assembly agent combining all elements using FFmpeg',
    finalizing: 'Final processing and quality checks for video output',
    completed: 'Video generation completed successfully!',
  };
  return messages[stage] || 'Processing video generation request...';
}

function getCurrentOperation(stage: string): string {
  const operations: Record<string, string> = {
    initializing: 'Loading agent configurations and establishing API connections',
    researching: 'Querying Serper API for relevant content and context information',
    generating_script: 'Using AI to generate compelling narrative structure and dialogue',
    refining_script: 'Adjusting timing, tone, and flow for optimal video engagement',
    processing_scene: 'Scene segmentation and visual description generation for assets',
    acquiring_assets: 'Searching Pexels, Unsplash, and Pixabay for relevant media',
    generating_speech: 'Converting text to natural-sounding speech via ElevenLabs API',
    creating_video: 'Assembling video components with transitions and effects',
    finalizing: 'Encoding final video and preparing for delivery',
    completed: 'Video ready for preview and download',
  };
  return operations[stage] || 'Executing video generation workflow';
}

function generateSubTasks(stage: string) {
  const subTaskSets: Record<string, any[]> = {
    researching: [
      { id: 'web-search', name: 'Web Search', status: 'completed', progress: 1.0, details: {} },
      { id: 'content-analysis', name: 'Content Analysis', status: 'in_progress', progress: 0.7, details: {} },
    ],
    generating_script: [
      { id: 'outline-generation', name: 'Outline Generation', status: 'completed', progress: 1.0, details: {} },
      { id: 'dialogue-creation', name: 'Dialogue Creation', status: 'in_progress', progress: 0.6, details: {} },
      { id: 'timing-optimization', name: 'Timing Optimization', status: 'pending', progress: 0.0, details: {} },
    ],
    acquiring_assets: [
      { id: 'pexels-search', name: 'Pexels Search', status: 'completed', progress: 1.0, details: {} },
      { id: 'unsplash-search', name: 'Unsplash Search', status: 'completed', progress: 1.0, details: {} },
      { id: 'ai-generation', name: 'AI Image Generation', status: 'in_progress', progress: 0.4, details: {} },
    ],
    creating_video: [
      { id: 'video-composition', name: 'Video Composition', status: 'in_progress', progress: 0.8, details: {} },
      { id: 'audio-sync', name: 'Audio Synchronization', status: 'in_progress', progress: 0.5, details: {} },
      { id: 'effects-rendering', name: 'Effects Rendering', status: 'pending', progress: 0.0, details: {} },
    ],
  };

  return subTaskSets[stage] || [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ run_id: string }> },
) {
  const { run_id } = await params;

  if (!run_id) {
    return NextResponse.json({ error: 'Run ID is required' }, { status: 400 });
  }

  try {
    const result = await proxyAgent(`/detailed-status/${run_id}`);
    if (result.ok || result.status === 404) {
      return proxyResultToNextResponse(result);
    }

    console.log('Backend unavailable for detailed status, returning mock payload:', result.error);
    const mockStatus = generateMockStatus(run_id);
    return NextResponse.json(mockStatus);
  } catch (error) {
    console.error('Error fetching detailed status:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch detailed status';
    const status = typeof message === 'string' && message.includes('404') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
