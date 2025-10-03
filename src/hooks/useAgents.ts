import { useState, useCallback } from 'react';
import { apiPost, apiGet, agentApiSse } from '@/utils/api';

// Types based on your API schema
interface ChatMessage {
  [key: string]: string;
}

interface ConversationState {
  status?: 'collecting' | 'ready_to_launch';
  missing?: string[];
  inputs?: Record<string, any>;
  notes?: string;
}

interface ChatResponse {
  reply: string;
  session_id?: string;
  user_id?: string;
  app_name?: string;
  conversation_state?: ConversationState | null;
}

interface FrontendVideoResponse {
  run_id: string;
  message: string;
}

interface GenerationStatus {
  status: string;
  final_report?: Record<string, any>;
  error?: string;
}

export const useAgents = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chat with the video coordinator agent
  const chatWithAgent = useCallback(async (messages: ChatMessage[], userId?: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await apiPost<ChatResponse>('/chat', {
        messages: messages,
        user_id: userId || 'default'
      });
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to chat with agent';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);


  // Generate video
  const generateVideo = useCallback(async (
    prompt: string, 
    category?: string, 
    contentType?: string, 
    subtype?: string
  ) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await apiPost<FrontendVideoResponse>('/generate-video', {
        prompt: prompt,
        category: category,
        content_type: contentType,
        subtype: subtype
      });
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate video';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Monitor generation status with SSE
  const monitorGeneration = useCallback((
    runId: string,
    onStatusUpdate: (status: GenerationStatus) => void,
    onError: (error: any) => void
  ) => {
    return agentApiSse(
      `/generation-status/${runId}`,
      onStatusUpdate,
      onError
    );
  }, []);

  // Get video status
  const getVideoStatus = useCallback(async (sessionId: string) => {
    try {
      const response = await apiGet(`/videos/${sessionId}/status`);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get video status';
      setError(errorMessage);
      throw err;
    }
  }, []);

  return {
    // State
    isLoading,
    error,
    
    // Actions
    chatWithAgent,
    generateVideo,
    monitorGeneration,
    getVideoStatus,
    
    // Utilities
    clearError: () => setError(null)
  };
};

