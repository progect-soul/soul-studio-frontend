import { NextRequest, NextResponse } from 'next/server';

import { 
  enhancedADKClient, 
  createEnhancedMessage, 
  generateEnhancedSessionId, 
  generateEnhancedUserId 
} from '@/lib/enhanced-adk-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const topic = (body.topic || body.prompt)?.trim();

    if (!topic) {
      return NextResponse.json({ 
        error: 'Topic/prompt is required and must be a string' 
      }, { status: 400 });
    }

    console.log('Enhanced video generation request:', { topic, body });

    // Get available enhanced apps
    const apps = await enhancedADKClient.listApps();
    if (apps.length === 0) {
      return NextResponse.json({ 
        error: 'No enhanced ADK agents available' 
      }, { status: 503 });
    }

    // Use the enhanced sequential video pipeline
    const appName = apps.find(app => app.includes('enhanced') || app.includes('sequential')) || apps[0];
    const userId = generateEnhancedUserId();
    
    // Create enhanced session with quality configuration
    const qualityConfig = {
      sfx_minimum_score: body.quality_config?.sfx_minimum_score || 0.8,
      narration_minimum_score: body.quality_config?.narration_minimum_score || 0.85,
      timeline_minimum_score: body.quality_config?.timeline_minimum_score || 0.85,
      max_retries: body.quality_config?.max_retries || 2,
      enable_professional_prompts: body.quality_config?.enable_professional_prompts !== false,
      enable_professional_processing: body.quality_config?.enable_professional_processing !== false,
      enable_professional_mixing: body.quality_config?.enable_professional_mixing !== false,
      audio_mixing_standard: body.quality_config?.audio_mixing_standard || 'broadcast'
    };

    const session = await enhancedADKClient.createSession(appName, userId, {
      video_request: {
        topic,
        duration: body.duration || 60,
        visual_style: body.visual_style || body.style || 'cinematic',
        target_audience: body.target_audience || 'general',
        emotion_tag: body.emotion_tag || 'inspiring',
        quality_requirements: {
          minimum_sfx_quality: qualityConfig.sfx_minimum_score,
          minimum_narration_quality: qualityConfig.narration_minimum_score,
          minimum_timeline_quality: qualityConfig.timeline_minimum_score,
          enable_quality_monitoring: true,
          enable_automatic_retry: true
        }
      }
    }, qualityConfig);

    console.log('Enhanced session created:', session.id);

    // Create enhanced message for video generation
    const prompt = `I want to create a professional-quality video about: ${topic}. 

REQUIREMENTS:
- Duration: ${body.duration || 60} seconds
- Visual style: ${body.visual_style || body.style || 'cinematic'}
- Target audience: ${body.target_audience || 'general'}
- Emotion/tone: ${body.emotion_tag || 'inspiring'}

QUALITY STANDARDS:
- SFX: Professional cinematic quality (minimum score: ${qualityConfig.sfx_minimum_score})
- Narration: Broadcast quality (minimum score: ${qualityConfig.narration_minimum_score})
- Timeline: Professional broadcast quality (minimum score: ${qualityConfig.timeline_minimum_score})
- Audio: ${qualityConfig.audio_mixing_standard} standard mixing

Please ensure all components meet professional quality standards with automatic quality validation and retry if needed.`;
    
    const message = createEnhancedMessage(prompt);

    // Run enhanced agent with quality monitoring
    const events = await enhancedADKClient.runAgent({
      app_name: appName,
      user_id: userId,
      session_id: session.id,
      new_message: message,
      streaming: false,
      quality_config: qualityConfig
    });

    console.log('Enhanced agent run completed, events:', events.length);

    // Get updated session to check state and quality metrics
    const updatedSession = await enhancedADKClient.getSession(appName, userId, session.id);

    // Extract quality information from events
    const qualityEvents = events.filter(event => event.quality_event);
    const qualityAssessments = qualityEvents.map(event => event.quality_event);

    // Calculate overall quality metrics
    const qualityMetrics = updatedSession.quality_metrics || {
      quality_history: [],
      quality_stats: {}
    };

    return NextResponse.json({
      success: true,
      session_id: session.id,
      app_name: appName,
      user_id: userId,
      events: events,
      session_state: updatedSession.state,
      quality_metrics: qualityMetrics,
      quality_assessments: qualityAssessments,
      quality_summary: {
        overall_quality_score: qualityMetrics.overall_quality_score,
        sfx_quality: qualityMetrics.sfx_quality_score,
        narration_quality: qualityMetrics.narration_quality_score,
        timeline_quality: qualityMetrics.timeline_quality_score,
        quality_gates_passed: qualityAssessments.every(qa => qa?.assessment.passes_gate),
        retry_count: qualityAssessments.reduce((max, qa) => Math.max(max, qa?.retry_count || 0), 0)
      },
      message: 'Enhanced video generation with quality monitoring completed successfully'
    });

  } catch (error) {
    console.error('Enhanced video generation API error:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ 
      error: message,
      enhanced_features: false 
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ 
    error: 'Method not allowed',
    message: 'Use POST to generate enhanced videos with quality monitoring'
  }, { status: 405 });
}
