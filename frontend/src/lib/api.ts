import { API_BASE_URL } from '@/config/constants';
import type {
  ApiResponse,
  Course,
  Assignment,
  CreateCourseInput,
  CreateAssignmentInput,
  UpdateAssignmentInput,
} from '@/types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// Helper function for API requests with error handling and retry
const apiRequest = async <T>(url: string, options: RequestInit = {}): Promise<ApiResponse<T>> => {
  const maxRetries = 3;
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...getAuthHeaders(),
          ...options.headers,
        },
      });

      // Check for 401 Unauthorized (token expired)
      if (response.status === 401) {
        // Try to refresh token
        const refreshResponse = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: getAuthHeaders(),
        });

        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          if (refreshData.success && refreshData.data.token) {
            // Update token in localStorage
            localStorage.setItem('token', refreshData.data.token);
            // Retry the original request
            retries++;
            continue;
          }
        }
        
        // If refresh failed, redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
        throw new Error('Authentication failed');
      }

      // Check for other errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API request failed with status ${response.status}`);
      }

      return response.json() as Promise<ApiResponse<T>>;
    } catch (error) {
      retries++;
      if (retries >= maxRetries) {
        throw error;
      }
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 1000 * retries));
    }
  }

  throw new Error('API request failed after multiple retries');
};

// ============================================
// Courses API
// ============================================
export const coursesApi = {
  getAll: async (): Promise<ApiResponse<Course[]>> => {
    return apiRequest<Course[]>(`${API_BASE_URL}/api/courses`);
  },

  create: async (data: CreateCourseInput): Promise<ApiResponse<Course>> => {
    return apiRequest<Course>(`${API_BASE_URL}/api/courses`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: Partial<CreateCourseInput>): Promise<ApiResponse<Course>> => {
    return apiRequest<Course>(`${API_BASE_URL}/api/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    return apiRequest<{ message: string }>(`${API_BASE_URL}/api/courses/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// Assignments API
// ============================================
export const assignmentsApi = {
  getAll: async (): Promise<ApiResponse<Assignment[]>> => {
    return apiRequest<Assignment[]>(`${API_BASE_URL}/api/assignments`);
  },

  create: async (data: CreateAssignmentInput): Promise<ApiResponse<Assignment>> => {
    return apiRequest<Assignment>(`${API_BASE_URL}/api/assignments`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: UpdateAssignmentInput): Promise<ApiResponse<Assignment>> => {
    return apiRequest<Assignment>(`${API_BASE_URL}/api/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  toggle: async (id: string, completed: boolean): Promise<ApiResponse<Assignment>> => {
    return apiRequest<Assignment>(`${API_BASE_URL}/api/assignments/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    });
  },

  delete: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    return apiRequest<{ message: string }>(`${API_BASE_URL}/api/assignments/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// Auth API
// ============================================
export const authApi = {
  refreshToken: async (): Promise<ApiResponse<{ token: string; user: any }>> => {
    return apiRequest<{ token: string; user: any }>(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
    });
  },
};
