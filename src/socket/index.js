import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:8080/chat';

let socket = null;
let isInitializing = false;
let initPromise = null;

/**
 * Initialize Socket.IO connection to /chat namespace
 * @param {string} token - JWT token for authentication
 * @returns {Promise<Object>} - Socket instance
 */
export const initSocket = async (token) => {
  // Return existing connected socket
  if (socket?.connected) {
    return socket;
  }

  // Return pending initialization promise if already initializing
  if (isInitializing && initPromise) {
    return initPromise;
  }

  isInitializing = true;

  initPromise = new Promise((resolve, reject) => {
    try {
      socket = io(SOCKET_URL, {
        // Authentication
        auth: {
          token,
        },

        // Transports: WebSocket only (MUST be before HTTP polling)
        transports: ['websocket'],

        // Reconnection settings
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,

        // Connection timeout (must be higher)
        timeout: 20000,

        // Auto-connect when socket is created
        autoConnect: true,

        // Force new connection
        forceNew: false,

        // Enable reconnection on upgrade
        upgrade: false,

        // Reuse existing connection
        rejectUnauthorized: false,
      });

      // Connection successful
      socket.on('connect', () => {
        isInitializing = false;
        initPromise = null;
        resolve(socket);
      });

      // Connection error
      socket.on('connect_error', (error) => {
        console.error('Socket connect_error:', error.message);
        // Don't reject here, let timeout handle it for retry logic
      });

      // Socket error event
      socket.on('error', (error) => {
        console.error('Socket error event:', error);
        if (!socket?.connected && isInitializing) {
          isInitializing = false;
          initPromise = null;
          reject(new Error(error || 'Socket error'));
        }
      });

      // Disconnect handler
      socket.on('disconnect', (reason) => {
        if (reason === 'io server disconnect') {
          // Server kicked us off, need to reconnect manually
          setTimeout(() => {
            if (socket && !socket.connected) {
              socket.connect();
            }
          }, 1000);
        }
      });

      // Connection timeout (failsafe)
      const connectionTimeout = setTimeout(() => {
        if (!socket?.connected && isInitializing) {
          isInitializing = false;
          initPromise = null;
          socket?.disconnect();
          socket = null;
          reject(
            new Error(
              'Socket connection timeout after 10s. Verify:\n' +
              '1. Backend is running on http://localhost:8080\n' +
              '2. /chat namespace exists: io.of("/chat")\n' +
              '3. CORS is enabled\n' +
              '4. JWT token is valid'
            )
          );
        }
      }, 10000);

      // Clear timeout if connected
      socket.once('connect', () => {
        clearTimeout(connectionTimeout);
      });
    } catch (error) {
      isInitializing = false;
      initPromise = null;
      console.error('Failed to create socket instance:', error.message);
      reject(error);
    }
  });

  return initPromise;
};

/**
 * Get the current socket instance
 * @returns {Object|null}
 */
export const getSocket = () => {
  return socket;
};

/**
 * Check if socket is connected
 * @returns {boolean}
 */
export const isSocketConnected = () => {
  return socket?.connected || false;
};

/**
 * Disconnect socket gracefully
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    isInitializing = false;
    initPromise = null;
  }
};

/**
 * Reconnect socket with new token
 * @param {string} token
 * @returns {Promise}
 */
export const reconnectSocket = async (token) => {
  disconnectSocket();
  return initSocket(token);
};

/**
 * Wait for socket to be connected with timeout
 * @param {number} timeoutMs - Timeout in milliseconds
 * @returns {Promise<Object|null>}
 */
export const waitForSocket = (timeoutMs = 10000) => {
  return new Promise((resolve) => {
    if (socket?.connected) {
      resolve(socket);
      return;
    }

    const startTime = Date.now();
    const checkInterval = setInterval(() => {
      if (socket?.connected) {
        clearInterval(checkInterval);
        resolve(socket);
      }

      if (Date.now() - startTime > timeoutMs) {
        clearInterval(checkInterval);
        resolve(null);
      }
    }, 100);
  });
};

// Socket event emitters
export const socketEmit = {
  sendMessage: (data) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('send_message', data);
    }
  },

  joinConversation: (conversationId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('join_conversation', { conversationId });
    }
  },

  userTyping: (conversationId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('user_typing', { conversationId });
    }
  },

  markMessageRead: (messageId, conversationId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('mark_message_read', { messageId, conversationId });
    }
  },

  deleteMessage: (messageId, conversationId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('delete_message', { messageId, conversationId });
    }
  },

  editMessage: (messageId, content, conversationId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('edit_message', { messageId, content, conversationId });
    }
  },

  blockUser: (userId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('block_user', { userId });
    }
  },

  unblockUser: (userId) => {
    const s = getSocket();
    if (s?.connected) {
      s.emit('unblock_user', { userId });
    }
  },
};

// Socket event listeners (for external subscription)
export const socketOn = {
  onConnectionSuccess: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('connection_success', callback);
    }
  },

  onNewMessage: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('new_message', callback);
    }
  },

  onTypingIndicator: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('typing_indicator', callback);
    }
  },

  onMessageRead: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('message_read', callback);
    }
  },

  onMessageDeleted: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('message_deleted', callback);
    }
  },

  onMessageEdited: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('message_edited', callback);
    }
  },

  onUserOnline: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('user_online', callback);
    }
  },

  onUserOffline: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('user_offline', callback);
    }
  },

  onSocketError: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('socket_error', callback);
    }
  },

  onDisconnect: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('disconnect', callback);
    }
  },

  onConnect: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('connect', callback);
    }
  },

  onConnectError: (callback) => {
    const s = getSocket();
    if (s) {
      s.on('connect_error', callback);
    }
  },
};

// Socket event listener removal
export const socketOff = {
  offConnectionSuccess: () => {
    const s = getSocket();
    if (s) {
      s.off('connection_success');
    }
  },

  offNewMessage: () => {
    const s = getSocket();
    if (s) {
      s.off('new_message');
    }
  },

  offTypingIndicator: () => {
    const s = getSocket();
    if (s) {
      s.off('typing_indicator');
    }
  },

  offMessageRead: () => {
    const s = getSocket();
    if (s) {
      s.off('message_read');
    }
  },

  offMessageDeleted: () => {
    const s = getSocket();
    if (s) {
      s.off('message_deleted');
    }
  },

  offMessageEdited: () => {
    const s = getSocket();
    if (s) {
      s.off('message_edited');
    }
  },

  offUserOnline: () => {
    const s = getSocket();
    if (s) {
      s.off('user_online');
    }
  },

  offUserOffline: () => {
    const s = getSocket();
    if (s) {
      s.off('user_offline');
    }
  },

  offSocketError: () => {
    const s = getSocket();
    if (s) {
      s.off('socket_error');
    }
  },

  offDisconnect: () => {
    const s = getSocket();
    if (s) {
      s.off('disconnect');
    }
  },

  offConnect: () => {
    const s = getSocket();
    if (s) {
      s.off('connect');
    }
  },

  offConnectError: () => {
    const s = getSocket();
    if (s) {
      s.off('connect_error');
    }
  },
};
