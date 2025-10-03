/**
 * API utility for making requests to the backend
 */
import { supabase } from './supabase'; // Import supabase client

// Define the base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000';

// Define the base URL for the agent's backend
const AGENT_API_BASE_URL = process.env.NEXT_PUBLIC_AGENT_BACKEND_URL || 'http://127.0.0.1:8001';

/**
 * Retry a function with exponential backoff
 * @param fn - Function to retry
 * @param retries - Number of retries
 * @param delay - Initial delay in ms
 * @returns Promise with the result of the function
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 300
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) {
      throw error;
    }

    // Wait for the specified delay
    await new Promise(resolve => setTimeout(resolve, delay));

    // Retry with exponential backoff
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

/**
 * Helper function to get the auth token
 */
const getAuthToken = async (): Promise<string | null> => {
  if (supabase) {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error("Error getting Supabase session:", error);
        return null;
      }
      if (session) {
        return session.access_token;
      }
    } catch (error) {
      console.error("Error getting Supabase auth token:", error);
      return null;
    }
  }
  return null;
};

// --- API Types (Mirroring Backend Pydantic Models) ---
export interface TaskSummary {
  task_id: string;
  status: string;
  input_topic: string;
  timestamp: string; // ISO 8601 format
}

export interface TaskListResponse {
  tasks: TaskSummary[];
}

// Assuming StatusResponse might be needed from backend
export interface StatusResponse {
  status: string;
  result?: Record<string, any> | null; // Or more specific type if known
  error?: string | null;
}

// Assuming TaskResponse might be needed from backend
export interface TaskResponse {
  task_id: string;
}

export interface VideoRequest {
  prompt: string;
  category?: string;
  content_type?: string;
  subtype?: string;
  style?: string; // Added for backend compatibility
}

export interface VideoResponse {
  run_id: string;
  message: string;
}

export interface GenerationStatus {
  status: string;
  final_report?: Record<string, any>;
  error?: string;
}

// Enhanced status interfaces for the new status system
export interface SubTask {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number;
  start_time?: string;
  end_time?: string;
  error?: string;
  details: Record<string, any>;
}

export interface EnhancedStatusUpdate {
  id: string;
  run_id: string;
  status_type: string;
  stage: string;
  message: string;
  progress: number;
  stage_progress: number;
  timestamp: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimated_completion?: string;
  current_operation?: string;
  sub_tasks: SubTask[];
  metadata: Record<string, any>;
  error?: string;
  retry_count: number;
  can_cancel: boolean;
  can_retry: boolean;
  troubleshooting_tips: string[];
  duration_seconds?: number;
  estimated_remaining_seconds?: number;
}

export interface DetailedStatusResponse {
  status: EnhancedStatusUpdate;
  history?: EnhancedStatusUpdate[];
}

/**
 * Make a GET request to the API
 * @param endpoint - The API endpoint (without /api prefix)
 * @param options - Additional fetch options
 * @param fallbackData - Optional fallback data to return if the request fails
 * @returns Promise with the response data
 */
export const apiGet = async <T>(
  endpoint: string,
  options?: RequestInit,
  fallbackData?: T
): Promise<T> => {
  const url = `/api${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

  try {
    return await retryWithBackoff(async () => {
      const token = await getAuthToken(); // Fetch the token
      // Use Record<string, string> for headers to allow arbitrary keys like Authorization
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options?.headers as Record<string, string>) || {}), // Merge existing headers, casting if necessary
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`; // Add the token if available
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: headers, // Use the updated headers
        // Add a timeout to prevent hanging requests
        signal: options?.signal || (typeof AbortController !== 'undefined' ? new AbortController().signal : undefined),
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const jsonResponse = await response.json();

      return jsonResponse as T;
    });
  } catch (error) {
    console.error(`API GET error for ${endpoint}. Status: ${(error as any)?.status}, StatusText: ${(error as any)?.statusText}, Message: ${(error as any)?.message}`);
    console.error("Full error object for /tasks:", JSON.stringify(error, Object.getOwnPropertyNames(error || {})));

    // If fallback data is provided, return it instead of throwing
    if (fallbackData !== undefined) {
      console.log(`Using fallback data for ${endpoint}`);
      return fallbackData;
    }

    // Otherwise, rethrow the error
    throw error;
  }
};

/**
 * Make a POST request to the API
 * @param endpoint - The API endpoint (without /api prefix)
 * @param data - The data to send in the request body
 * @param options - Additional fetch options
 * @param fallbackData - Optional fallback data to return if the request fails
 * @returns Promise with the response data
 */
export const apiPost = async <T>(
  endpoint: string,
  data: any,
  options?: RequestInit,
  fallbackData?: T
): Promise<T> => {
  const url = `/api${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

  try {
    return await retryWithBackoff(async () => {
      const token = await getAuthToken(); // Fetch the token
      // Use Record<string, string> for headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options?.headers as Record<string, string>) || {}), // Merge existing headers
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`; // Add the token if available
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: headers, // Use the updated headers
        body: JSON.stringify(data),
        // Add a timeout to prevent hanging requests
        signal: options?.signal || (typeof AbortController !== 'undefined' ? new AbortController().signal : undefined),
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const jsonResponse = await response.json();

      // Handle both old and new API response formats
      // New format has { success: boolean, data: T }
      // Old format directly returns the data
      if (jsonResponse && typeof jsonResponse === 'object' && 'success' in jsonResponse) {
        if (jsonResponse.success === false) {
          throw new Error(jsonResponse.error || 'API request failed');
        }
        return jsonResponse.data as T;
      }

      // Return the response directly for backward compatibility
      return jsonResponse as T;
    });
  } catch (error) {
    console.error(`API POST error for ${endpoint}:`, error);

    // If fallback data is provided, return it instead of throwing
    if (fallbackData !== undefined) {
      console.log(`Using fallback data for ${endpoint}`);
      return fallbackData;
    }

    // Otherwise, rethrow the error
    throw error;
  }
};

/**
 * Make a POST request to the agent API without the /api prefix
 * @param endpoint - The API endpoint
 * @param data - The data to send in the request body
 * @param options - Additional fetch options
 * @returns Promise with the response data
 */
export const agentApiPost = async <T>(
  endpoint: string,
  data: any,
  options?: RequestInit
): Promise<T> => {
  const url = `${AGENT_API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  console.log(`[Agent API Request] POST ${url}`, { body: data }); // Log request

  try {
    return await retryWithBackoff(async () => {
      const token = await getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options?.headers as Record<string, string>) || {}),
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(data),
        signal: options?.signal || (typeof AbortController !== 'undefined' ? new AbortController().signal : undefined),
        ...options,
      });

      console.log(`[Agent API Response] POST ${url} - Status: ${response.status}`); // Log response status

      if (!response.ok) {
        const errorText = await response.text(); // Get more details for logging
        console.error(`[Agent API Error] POST ${url} - Status: ${response.status}, StatusText: ${response.statusText}, Body: ${errorText}`);

        // Try to parse error response as JSON
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { detail: errorText || response.statusText };
        }

        // Create error with status information
        let errorMessage = errorData.detail || `API error: ${response.status} ${response.statusText}`;

        // Handle array of validation errors
        if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail.map((err: any) => err.msg || err).join(', ');
        }

        const error = new Error(errorMessage);
        (error as any).status = response.status;
        (error as any).response = { status: response.status, data: errorData };
        throw error;
      }

      const jsonResponse = await response.json();
      console.log(`[Agent API Response] POST ${url} - Success`, { response: jsonResponse }); // Log successful response

      // This part for handling { success: boolean, data: T } can remain if needed,
      // but the backend /generate-video currently doesn't use this structure.
      // It returns VideoResponse directly.
      if (jsonResponse && typeof jsonResponse === 'object' && 'success' in jsonResponse) {
        if (jsonResponse.success === false) {
          console.error(`[Agent API Error] POST ${url} - Business logic error:`, jsonResponse.error);
          throw new Error(jsonResponse.error || 'API request failed due to business logic.');
        }
        return jsonResponse.data as T;
      }

      return jsonResponse as T;
    });
  } catch (error) {
    // The console.error for the caught error is already present
    // but we can enhance it to ensure it's clearly marked as an agent API error.
    console.error(`[Agent API Error] POST ${url} - Exception during agentApiPost:`, error);
    throw error; // Re-throw the error so UI can handle it
  }
};

/**
 * Make a GET request to the agent API without the /api prefix
 * @param endpoint - The API endpoint
 * @param options - Additional fetch options
 * @returns Promise with the response data
 */
export const agentApiGet = async <T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> => {
  const url = `${AGENT_API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  console.log(`[Agent API Request] GET ${url}`);

  try {
    return await retryWithBackoff(async () => {
      const token = await getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...((options?.headers as Record<string, string>) || {}),
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: headers,
        signal: options?.signal || (typeof AbortController !== 'undefined' ? new AbortController().signal : undefined),
        ...options,
      });

      console.log(`[Agent API Response] GET ${url} - Status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[Agent API Error] GET ${url} - Status: ${response.status}, StatusText: ${response.statusText}, Body: ${errorText}`);

        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { detail: errorText || response.statusText };
        }

        let errorMessage = errorData.detail || `API error: ${response.status} ${response.statusText}`;

        // Handle array of validation errors
        if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail.map((err: any) => err.msg || err).join(', ');
        }

        const error = new Error(errorMessage);
        (error as any).status = response.status;
        (error as any).response = { status: response.status, data: errorData };
        throw error;
      }

      const jsonResponse = await response.json();
      return jsonResponse as T;
    });
  } catch (error) {
    console.error(`[Agent API Error] GET ${url} - Exception during agentApiGet:`, error);
    throw error;
  }
};

/**
 * Upload a file to the API
 * @param endpoint - The API endpoint (without /api prefix)
 * @param formData - FormData object containing the file and other data
 * @param options - Additional fetch options
 * @param fallbackData - Optional fallback data to return if the request fails
 * @returns Promise with the response data
 */
export const apiUpload = async <T>(
  endpoint: string,
  formData: FormData,
  options?: RequestInit,
  fallbackData?: T
): Promise<T> => {
  const url = `${API_BASE_URL}/api${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

  try {
    return await retryWithBackoff(async () => {
      const token = await getAuthToken();
      // For FormData, we don't set Content-Type; the browser does it.
      // We only add Authorization if available. Use Record<string, string>.
      const headers: Record<string, string> = {
        ...((options?.headers as Record<string, string>) || {}), // Merge existing headers
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: headers, // Pass potentially modified headers
        body: formData,
        // Add a timeout to prevent hanging requests
        signal: options?.signal || (typeof AbortController !== 'undefined' ? new AbortController().signal : undefined),
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const jsonResponse = await response.json();

      // Handle both old and new API response formats
      // New format has { success: boolean, data: T }
      // Old format directly returns the data
      if (jsonResponse && typeof jsonResponse === 'object' && 'success' in jsonResponse) {
        if (jsonResponse.success === false) {
          throw new Error(jsonResponse.error || 'API request failed');
        }
        return jsonResponse.data as T;
      }

      // Return the response directly for backward compatibility
      return jsonResponse as T;
    });
  } catch (error) {
    console.error(`API upload error for ${endpoint}:`, error);

    // If fallback data is provided, return it instead of throwing
    if (fallbackData !== undefined) {
      console.log(`Using fallback data for ${endpoint}`);
      return fallbackData;
    }

    // Otherwise, rethrow the error
    throw error;
  }
};

/**
 * Check if the backend API is available
 * @returns Promise<boolean> - True if the API is available, false otherwise
 */
export const isApiAvailable = async (): Promise<boolean> => {
  try {
    // Use the Next.js internal API health check endpoint
    const response = await fetch('/api/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Add a timeout to prevent hanging requests (3 seconds)
      signal: AbortSignal.timeout(3000),
    });

    if (response.ok) {
      console.log('API health check successful');
      return true;
    } else {
      console.warn(`API health check failed with status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error('API availability check failed:', error);
    return false;
  }
};

/**
 * Make a DELETE request to the API
 * @param endpoint - The API endpoint (without /api prefix)
 * @param options - Additional fetch options
 * @returns Promise resolving when the request is successful (usually no content)
 */
export const apiDelete = async (
  endpoint: string,
  options?: RequestInit
): Promise<void> => {
  const url = `${API_BASE_URL}/api${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

  try {
    await retryWithBackoff(async () => {
      const token = await getAuthToken(); // Fetch the token
      const headers: Record<string, string> = {
        ...((options?.headers as Record<string, string>) || {}),
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`; // Add the token if available
      }

      const response = await fetch(url, {
        method: 'DELETE',
        headers: headers, // Use the updated headers
        signal: options?.signal || (typeof AbortController !== 'undefined' ? new AbortController().signal : undefined),
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      // DELETE might not return content, so check for status 204 or parse JSON if content exists
      if (response.status === 204) {
        return; // No content, successful delete
      }

      try {
        const jsonResponse = await response.json();
        // Handle potential { success: false, error: '...' } from backend
        if (jsonResponse && typeof jsonResponse === 'object' && 'success' in jsonResponse && jsonResponse.success === false) {
          throw new Error(jsonResponse.error || 'API delete request failed');
        }
        // Optionally handle successful JSON response if the backend sends one
      } catch (e) {
        // Ignore JSON parsing errors if response body is empty or not JSON
        if (!(e instanceof SyntaxError)) {
          throw e; // Re-throw other errors
        }
      }
    });
  } catch (error) {
    console.error(`API DELETE error for ${endpoint}:`, error);
    throw error;
  }
};

// --- Realtime Database Helpers ---
export const apiDatabaseGet = async <T>(
  nodePath: string,
  recaptchaToken: string
): Promise<T> => {
  return apiGet<T>(
    `/database/${nodePath}?recaptchaToken=${encodeURIComponent(recaptchaToken)}`
  );
};

export const apiDatabaseSet = async <T>(
  nodePath: string,
  payload: any,
  recaptchaToken: string
): Promise<T> => {
  return apiPost<T>(
    `/database/${nodePath}?recaptchaToken=${encodeURIComponent(recaptchaToken)}`,
    payload
  );
};

// --- Task Management API Functions ---

/**
 * Fetches the list of tasks.
 * @param options - Optional fetch options.
 * @returns Promise with the list of tasks.
 */
export const apiGetTasks = async (options?: RequestInit): Promise<TaskListResponse> => {
  // The backend returns { tasks: [...] }, so we expect TaskListResponse directly
  return apiGet<TaskListResponse>('tasks', options);
};

/**
 * Sends a request to cancel a task.
 * @param taskId - The ID of the task to cancel.
 * @param options - Optional fetch options.
 * @returns Promise with the status response after cancellation attempt.
 */
export const apiCancelTask = async (taskId: string, options?: RequestInit): Promise<StatusResponse> => {
  // The backend returns the updated status object
  return apiPost<StatusResponse>(`tasks/${taskId}/cancel`, {}, options); // Sending empty body for POST
};

/**
 * Sends a request to delete a task.
 * @param taskId - The ID of the task to delete.
 * @param options - Optional fetch options.
 * @returns Promise resolving on successful deletion.
 */
export const apiDeleteTask = async (taskId: string, options?: RequestInit): Promise<void> => {
  return apiDelete(`tasks/${taskId}`, options);
};

// Add apiGetTaskResult function
export const apiGetTaskResult = async (taskId: string): Promise<StatusResponse> => {
  return apiGet<StatusResponse>(`/results/${taskId}`);
};

/**
 * Connect to an SSE endpoint on the agent API
 * @param endpoint - The API endpoint
 * @param onMessage - Callback for when a message is received
 * @param onError - Callback for when an error occurs
 * @returns A function to close the connection
 */
export const agentApiSse = (
  endpoint: string,
  onMessage: (data: GenerationStatus) => void,
  onError: (error: any) => void
): (() => void) => {
  const url = `${AGENT_API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      // Handle SSE data format properly
      let eventData = event.data;
      
      // If the data starts with "data: ", extract the JSON part
      if (typeof eventData === 'string' && eventData.startsWith('data: ')) {
        eventData = eventData.substring(6); // Remove "data: " prefix
      }
      
      // Parse the JSON content
      const data = JSON.parse(eventData);
      onMessage(data);
    } catch (error) {
      console.error('SSE parsing error:', error, 'Raw data:', event.data);
      onError(error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('SSE connection error:', error);
    onError(error);
    eventSource.close();
  };

  return () => {
    eventSource.close();
  };
};

/**
 * Enhanced SSE connection for detailed status updates
 * @param endpoint - The API endpoint
 * @param onMessage - Callback for when a message is received
 * @param onError - Callback for when an error occurs
 * @returns A function to close the connection
 */
export const agentApiEnhancedSse = (
  endpoint: string,
  onMessage: (data: EnhancedStatusUpdate) => void,
  onError: (error: any) => void
): (() => void) => {
  const url = `${AGENT_API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      // Handle SSE data format properly
      let eventData = event.data;
      
      // If the data starts with "data: ", extract the JSON part
      if (typeof eventData === 'string' && eventData.startsWith('data: ')) {
        eventData = eventData.substring(6); // Remove "data: " prefix
      }
      
      // Parse the JSON content
      const data = JSON.parse(eventData);
      onMessage(data);
    } catch (error) {
      console.error('Enhanced SSE parsing error:', error, 'Raw data:', event.data);
      onError(error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('Enhanced SSE connection error:', error);
    onError(error);
    eventSource.close();
  };

  return () => {
    eventSource.close();
  };
};

/**
 * Get detailed status information for a run
 * @param runId - The run ID to get status for
 * @returns Promise with detailed status response
 */
export const getDetailedStatus = async (runId: string): Promise<EnhancedStatusUpdate> => {
  return agentApiGet<EnhancedStatusUpdate>(`/detailed-status/${runId}`);
};

/**
 * Cancel a running process
 * @param runId - The run ID to cancel
 * @returns Promise with cancellation response
 */
export const cancelRun = async (runId: string): Promise<{ success: boolean; message: string; status: string }> => {
  return agentApiPost<{ success: boolean; message: string; status: string }>(`/cancel-run/${runId}`, {});
};

/**
 * Retry a failed process
 * @param runId - The run ID to retry
 * @returns Promise with retry response
 */
export const retryRun = async (runId: string): Promise<{ success: boolean; message: string; status: string }> => {
  return agentApiPost<{ success: boolean; message: string; status: string }>(`/retry-run/${runId}`, {});
};

/**
 * Get status history for a run
 * @param runId - The run ID to get history for
 * @returns Promise with status history
 */
export const getStatusHistory = async (runId: string): Promise<{ run_id: string; history: EnhancedStatusUpdate[]; total_updates: number }> => {
  return agentApiGet<{ run_id: string; history: EnhancedStatusUpdate[]; total_updates: number }>(`/status-history/${runId}`);
};
