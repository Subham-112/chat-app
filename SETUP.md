# Chat Frontend - Setup & Run Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The app will be available at: **http://localhost:5173**

---

## Project Overview

This is a **production-ready React chat frontend** built with:
- **React 19** - UI framework
- **React Router 6** - Client-side routing
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP requests
- **TailwindCSS** - Styling (WhatsApp Web-like design)
- **Vite** - Build tool with HMR

---

## Expected Backend

Your backend should be running on **http://localhost:8080** with:

1. **REST API** at: `http://localhost:8080/api/chat`
2. **Socket.IO** at: `http://localhost:8080/chat`

The frontend sends JWT token via:
```javascript
socket = io(SOCKET_URL, {
  auth: { token: JWT }
})
```

---

## Features Implemented

### Authentication
- ✅ Login page with email/password
- ✅ JWT token persistence in localStorage
- ✅ Protected routes
- ✅ Logout functionality

### Conversations
- ✅ List all conversations
- ✅ Create direct conversations
- ✅ Create group conversations
- ✅ Archive/Unarchive
- ✅ Mute/Unmute
- ✅ Delete conversations
- ✅ Search conversations
- ✅ View unread count

### Chat Window
- ✅ Load messages
- ✅ Send messages (Socket.IO + REST fallback)
- ✅ Edit own messages
- ✅ Delete own messages
- ✅ Search messages in conversation
- ✅ Typing indicators
- ✅ Read receipts
- ✅ Block/Unblock users
- ✅ Auto-scroll to latest

### Real-Time
- ✅ Socket.IO client setup
- ✅ Socket event handlers
- ✅ Typing indicator
- ✅ Message read notification
- ✅ Message deleted notification
- ✅ Message edited notification

---

## Project Structure

```
src/
├── api/
│   └── index.js              # REST API client
├── socket/
│   └── index.js              # Socket.IO client
├── context/
│   ├── AuthContext.jsx       # Auth state + localStorage
│   └── ChatContext.jsx       # Chat state + reducers
├── pages/
│   ├── Login.jsx             # Login page
│   ├── Conversations.jsx     # Conversations list
│   └── ChatWindow.jsx        # Chat interface
├── components/
│   ├── ChatMessage.jsx       # Message bubble
│   └── ChatInput.jsx         # Message input
├── App.jsx                   # Main app + routing
└── main.jsx                  # Entry point
```

---

## How It Works

### 1. Authentication Flow
```
User Login → JWT stored → initSocket(token) → Redirect to /conversations
```

### 2. Conversation Selection
```
Click conversation → setActiveConversation → socket.emit('join_conversation') → Navigate to ChatWindow
```

### 3. Message Sending
```
User types → handleTyping() → emit('user_typing') → User sends → socket.emit('send_message')
Backend broadcasts → socket.on('new_message') → ChatContext receives → Messages update
```

### 4. Real-Time Updates
```
Socket listener → ChatContext reducer → Component re-renders
```

---

## Testing Locally

### Demo Login
- **Email**: any@email.com
- **Password**: any123

The demo mode generates a mock JWT token. In production, this would call your auth backend.

### Test Socket Events
Open browser DevTools → Network → WS tab to see Socket.IO events.

### Test API Calls
Open browser DevTools → Network → XHR tab to see REST API calls.

---

## Building for Production

```bash
npm run build
```

Output: `dist/` folder

Deploy to your hosting (Vercel, Netlify, etc.)

---

## Environment Configuration

Create `.env` file (optional):
```
VITE_API_BASE_URL=http://localhost:8080/api/chat
VITE_SOCKET_URL=http://localhost:8080/chat
```

Then update `src/api/index.js` and `src/socket/index.js` to use these.

---

## API Contract Expected

### REST Endpoints

**Conversations:**
```
GET    /api/chat/conversations
POST   /api/chat/conversations/direct { userId }
POST   /api/chat/conversations/group { name, members }
GET    /api/chat/conversations/:id/messages
PUT    /api/chat/conversations/:id/mark-read
GET    /api/chat/conversations/:id/unread-count
PUT    /api/chat/conversations/:id/archive
PUT    /api/chat/conversations/:id/unarchive
PUT    /api/chat/conversations/:id/mute
PUT    /api/chat/conversations/:id/unmute
DELETE /api/chat/conversations/:id
GET    /api/chat/conversations/:id/search?q=query
```

**Messages:**
```
POST   /api/chat/messages { conversationId, content }
```

**Blocking:**
```
POST   /api/chat/block { userId }
POST   /api/chat/unblock { userId }
GET    /api/chat/blocked-users
```

### Socket Events (Client → Server)
```
send_message { conversationId, content, timestamp }
join_conversation { conversationId }
user_typing { conversationId }
mark_message_read { messageId, conversationId }
delete_message { messageId, conversationId }
edit_message { messageId, content, conversationId }
block_user { userId }
unblock_user { userId }
```

### Socket Events (Server → Client)
```
connection_success
new_message { id, senderId, senderName, content, timestamp, conversationId }
typing_indicator { userId, isTyping, conversationId }
message_read { messageId, userId, conversationId }
message_deleted { messageId, conversationId }
message_edited { messageId, content, conversationId }
user_online { userId }
user_offline { userId }
socket_error { message }
```

---

## Troubleshooting

### "Socket not connecting"
1. Check backend is running: `http://localhost:8080`
2. Check CORS is enabled on backend
3. Check browser console for errors

### "Messages not sending"
1. Open DevTools → Network → see if Socket.IO event is sent
2. Check if REST fallback is working
3. Verify token is valid in localStorage

### "Styling looks broken"
1. Ensure Tailwind CSS is building
2. Check `src/index.css` has `@tailwind` directives
3. Clear browser cache

### "Login not working"
1. In demo mode, any email/password works
2. Check `src/pages/Login.jsx` for actual API integration
3. Replace mock response with real API call

---

## Development Tips

1. **useAuth()** - Always available in components
2. **useChat()** - Use for chat state
3. **Socket events** - Subscribe in useEffect, unsubscribe on cleanup
4. **localStorage** - Data persists across sessions
5. **HMR** - Vite auto-refreshes on file changes

---

## Common Modifications

### Change Backend URL
```javascript
// src/api/index.js
const API_BASE_URL = 'https://your-backend.com/api/chat';

// src/socket/index.js
const SOCKET_URL = 'https://your-backend.com/chat';
```

### Add Authentication API
```javascript
// src/pages/Login.jsx
const response = await fetch('http://localhost:8080/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
const data = await response.json();
login(data.user, data.token);
```

### Customize Styling
- Edit `src/index.css` for custom Tailwind
- Modify `tailwind.config.js` for theme
- Update message bubble styles in `ChatMessage.jsx`

---

## Next Steps

1. Run `npm install`
2. Ensure backend is running on port 8080
3. Run `npm run dev`
4. Open http://localhost:5173
5. Login with any credentials
6. Start chatting!

---

## Support

See README.md for detailed documentation.
