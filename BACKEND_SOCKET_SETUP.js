/**
 * BACKEND SOCKET.IO SETUP - CORRECT CONFIGURATION
 * This is how your Node.js backend MUST be configured
 * to work with the fixed React frontend
 */

// ============================================
// 1. INITIALIZE SOCKET.IO WITH CORS
// ============================================

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = socketIo(server, {
  // CRITICAL: Enable CORS for frontend connection
  cors: {
    origin: 'http://localhost:5173', // React dev server
    methods: ['GET', 'POST'],
    credentials: true,
  },

  // CRITICAL: Specify transports (WebSocket only for frontend)
  transports: ['websocket', 'polling'],

  // Connection settings
  pingInterval: 25000,
  pingTimeout: 60000,

  // Path (default is /socket.io/)
  path: '/socket.io/',
});

// ============================================
// 2. CREATE /chat NAMESPACE (CRITICAL)
// ============================================

const chatNamespace = io.of('/chat');

chatNamespace.on('connection', (socket) => {
  console.log(`User connected to /chat: ${socket.id}`);

  // ============================================
  // 3. VERIFY JWT TOKEN ON CONNECT
  // ============================================

  const token = socket.handshake.auth.token;
  if (!token) {
    console.log('No token provided, disconnecting');
    socket.disconnect();
    return;
  }

  // Verify JWT here (add your JWT verification logic)
  // const decoded = verifyJWT(token);
  // socket.userId = decoded._id;

  // ============================================
  // 4. EMIT CONNECTION SUCCESS
  // ============================================

  socket.emit('connection_success', {
    message: 'Connected to /chat namespace',
    socketId: socket.id,
  });

  // ============================================
  // 5. JOIN CONVERSATION ROOM
  // ============================================

  socket.on('join_conversation', ({ conversationId }) => {
    socket.join(`conversation:${conversationId}`);
    console.log(`${socket.id} joined conversation:${conversationId}`);
  });

  // ============================================
  // 6. SEND MESSAGE
  // ============================================

  socket.on('send_message', async (data) => {
    const { conversationId, content, timestamp } = data;

    try {
      // Save to database
      // const message = await Message.create({...});

      // Broadcast to conversation room
      chatNamespace.to(`conversation:${conversationId}`).emit('new_message', {
        id: Date.now().toString(),
        conversationId,
        senderId: socket.userId,
        senderName: 'User',
        content,
        timestamp,
        read: false,
        edited: false,
      });
    } catch (error) {
      socket.emit('socket_error', error.message);
    }
  });

  // ============================================
  // 7. TYPING INDICATOR
  // ============================================

  socket.on('user_typing', ({ conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('typing_indicator', {
      userId: socket.userId,
      isTyping: true,
      conversationId,
    });
  });

  // ============================================
  // 8. MARK MESSAGE READ
  // ============================================

  socket.on('mark_message_read', ({ messageId, conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('message_read', {
      messageId,
      userId: socket.userId,
      conversationId,
    });
  });

  // ============================================
  // 9. DELETE MESSAGE
  // ============================================

  socket.on('delete_message', ({ messageId, conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('message_deleted', {
      messageId,
      conversationId,
    });
  });

  // ============================================
  // 10. EDIT MESSAGE
  // ============================================

  socket.on('edit_message', ({ messageId, content, conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit('message_edited', {
      messageId,
      content,
      conversationId,
    });
  });

  // ============================================
  // 11. DISCONNECT HANDLER
  // ============================================

  socket.on('disconnect', () => {
    console.log(`User disconnected from /chat: ${socket.id}`);
    // Emit user_offline to all other users
    chatNamespace.emit('user_offline', { userId: socket.userId });
  });

  // ============================================
  // 12. ERROR HANDLER
  // ============================================

  socket.on('error', (error) => {
    console.error('Socket error:', error);
    socket.emit('socket_error', error.message);
  });
});

// ============================================
// 3. START SERVER
// ============================================

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Socket.IO available at http://localhost:${PORT}/socket.io/`);
  console.log(`Chat namespace at ws://localhost:${PORT}/chat`);
});

// ============================================
// IMPORTANT NOTES:
// ============================================

/**
 * ✅ DO:
 * 1. Use io.of("/chat") - creates /chat namespace
 * 2. Enable CORS: cors: { origin: 'http://localhost:5173' }
 * 3. Set transports: ['websocket', 'polling']
 * 4. Verify JWT token on connection
 * 5. Emit 'connection_success' on successful auth
 * 6. Use socket.to() and socket.broadcast to send to others
 * 7. Use socket.emit() to send to specific socket
 * 8. Use io.of('/chat').to() to send to specific namespace room
 *
 * ❌ DON'T:
 * 1. Use default namespace - MUST use /chat
 * 2. Forget CORS configuration
 * 3. Allow all transports without specifying
 * 4. Skip JWT verification
 * 5. Use io.on() instead of io.of('/chat').on()
 *
 * ERROR MAPPING:
 * - "Invalid namespace" → Backend not using io.of("/chat")
 * - "WebSocket closed" → Connection refused, check CORS
 * - "Socket timeout" → Backend not accepting connections
 * - "connect_error" → JWT verification failed
 */
