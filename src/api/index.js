import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/chat';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle consistent API format
apiClient.interceptors.response.use(
  (response) => {
    // Backend returns: { statusCode, success, message, data }
    // We normalize to always return data or empty array/object
    return response.data;
  },
  (error) => {
    // Handle errors gracefully
    if (error.response?.data) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject({
      success: false,
      message: error.message || 'API request failed',
      data: null,
    });
  }
);

/**
 * Safely extract data from API response
 * Handles both array and object responses with fallback to empty array
 * @param {*} response - API response
 * @returns {Array|Object} - Data or empty array/object
 */
const extractData = (response) => {
  // If response is already just data (from interceptor normalization)
  if (Array.isArray(response)) {
    return response;
  }

  // If response has nested data array
  if (response && typeof response === 'object' && Array.isArray(response.data)) {
    return response.data;
  }

  // If response is object with data
  if (response && typeof response === 'object' && response.data) {
    return response.data;
  }

  // Single object response (not array)
  if (response && typeof response === 'object' && !Array.isArray(response)) {
    return response;
  }

  // Fallback to empty array for list endpoints
  return [];
};

// API methods
export const conversationAPI = {
  // Create direct conversation
  createDirect: async (participantId) => {
    const response = await apiClient.post('/conversations/direct', { participantId });
    return extractData(response);
  },

  // Create group conversation
  createGroup: async (name, members) => {
    const response = await apiClient.post('/conversations/group', { name, members });
    return extractData(response);
  },

  // Get all conversations
  getAll: async () => {
    const response = await apiClient.get('/conversations');
    // Always return array for list endpoints
    const data = extractData(response);
    return Array.isArray(data) ? data : [];
  },

  // Get conversation messages
  getMessages: async (conversationId) => {
    const response = await apiClient.get(`/conversations/${conversationId}/messages`);
    const data = extractData(response);
    return Array.isArray(data) ? data : [];
  },

  // Search messages
  searchMessages: async (conversationId, query) => {
    const response = await apiClient.get(`/conversations/${conversationId}/search`, {
      params: { q: query },
    });
    const data = extractData(response);
    return Array.isArray(data) ? data : [];
  },

  // Mark conversation as read
  markAsRead: async (conversationId) => {
    const response = await apiClient.put(`/conversations/${conversationId}/mark-read`);
    return extractData(response);
  },

  // Get unread count
  getUnreadCount: async (conversationId) => {
    const response = await apiClient.get(`/conversations/${conversationId}/unread-count`);
    return extractData(response);
  },

  // Archive conversation
  archive: async (conversationId) => {
    const response = await apiClient.put(`/conversations/${conversationId}/archive`);
    return extractData(response);
  },

  // Unarchive conversation
  unarchive: async (conversationId) => {
    const response = await apiClient.put(`/conversations/${conversationId}/unarchive`);
    return extractData(response);
  },

  // Mute conversation
  mute: async (conversationId) => {
    const response = await apiClient.put(`/conversations/${conversationId}/mute`);
    return extractData(response);
  },

  // Unmute conversation
  unmute: async (conversationId) => {
    const response = await apiClient.put(`/conversations/${conversationId}/unmute`);
    return extractData(response);
  },

  // Delete conversation
  delete: async (conversationId) => {
    const response = await apiClient.delete(`/conversations/${conversationId}`);
    return extractData(response);
  },
};

export const blockAPI = {
  // Block user
  blockUser: async (userId) => {
    const response = await apiClient.post('/block', { userId });
    return extractData(response);
  },

  // Unblock user
  unblockUser: async (userId) => {
    const response = await apiClient.post('/unblock', { userId });
    return extractData(response);
  },

  // Get blocked users
  getBlockedUsers: async () => {
    const response = await apiClient.get('/blocked-users');
    const data = extractData(response);
    return Array.isArray(data) ? data : [];
  },
};

export const messageAPI = {
  // Send message (REST fallback)
  send: async (conversationId, content) => {
    const response = await apiClient.post('/messages', { conversationId, content });
    return extractData(response);
  },
};

export default apiClient;

