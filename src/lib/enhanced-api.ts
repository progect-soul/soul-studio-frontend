/**
 * Enhanced API for video generation and agent management
 */
import { agentApiPost, agentApiGet } from '@/utils/api'

export interface RunAgentRequest {
  agent_name: string
  prompt: string
  session_id?: string
}

export interface RunAgentResponse {
  run_id: string
  session_id: string
  message: string
  status: string
}

export interface AgentStatus {
  run_id: string
  status: string
  progress?: number
  message?: string
  result?: any
  error?: string
}

/**
 * Enhanced Video API for agent operations
 */
export const enhancedVideoAPI = {
  /**
   * Run an agent with a given prompt
   * @param agentName - Name of the agent to run
   * @param prompt - The prompt to send to the agent
   * @param sessionId - Optional session ID
   * @returns Promise with run response
   */
  runAgent: async (
    agentName: string, 
    prompt: string, 
    sessionId?: string
  ): Promise<RunAgentResponse> => {
    const request: RunAgentRequest = {
      agent_name: agentName,
      prompt,
      session_id: sessionId
    }
    
    return agentApiPost<RunAgentResponse>('/run-agent', request)
  },

  /**
   * Get the status of a running agent
   * @param runId - The run ID to check status for
   * @returns Promise with agent status
   */
  getAgentStatus: async (runId: string): Promise<AgentStatus> => {
    return agentApiGet<AgentStatus>(`/agent-status/${runId}`)
  },

  /**
   * Cancel a running agent
   * @param runId - The run ID to cancel
   * @returns Promise with cancellation response
   */
  cancelAgent: async (runId: string): Promise<{ success: boolean; message: string }> => {
    return agentApiPost<{ success: boolean; message: string }>(`/cancel-agent/${runId}`, {})
  },

  /**
   * Generate a video using the video generation system
   * @param topic - The video topic
   * @param options - Additional generation options
   * @returns Promise with generation response
   */
  generateVideo: async (
    topic: string,
    options: {
      duration?: number
      visual_style?: string
      target_audience?: string
      emotion_tag?: string
      session_id?: string
    } = {}
  ): Promise<{ session_id: string; message: string; websocket_url: string }> => {
    return agentApiPost('/generate-video', {
      topic,
      duration: options.duration || 60,
      visual_style: options.visual_style || 'cinematic',
      target_audience: options.target_audience || 'general',
      emotion_tag: options.emotion_tag || 'inspiring',
      session_id: options.session_id
    })
  }
}

export default enhancedVideoAPI