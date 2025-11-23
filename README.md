# React Chat Frontend

A complete production-ready React chat application frontend with real-time messaging, Socket.IO integration, and a WhatsApp-like UI using TailwindCSS.

## Features

✅ **Authentication** - Login with JWT token persistence
✅ **Real-Time Messaging** - Socket.IO integration for instant messages
✅ **Conversation Management** - Create, archive, mute, delete conversations
✅ **Message Actions** - Edit, delete, search messages
✅ **Typing Indicators** - See when users are typing
✅ **Read Receipts** - View message read status
✅ **Block/Unblock Users** - Control interactions
✅ **Direct & Group Chats** - Support for both conversation types
✅ **Responsive UI** - WhatsApp Web-like design
✅ **TailwindCSS Styling** - Modern, clean interface

## Project Structure

```
src/
├── api/                    # REST API client with axios
│   └── index.js           # API endpoints
├── socket/                # Socket.IO client
│   └── index.js           # Socket initialization & events
├── context/               # React Context providers
│   ├── AuthContext.jsx    # Authentication & user data
│   └── ChatContext.jsx    # Chat state management with reducers
├── pages/                 # Page components
│   ├── Login.jsx          # Login page
│   ├── Conversations.jsx  # Conversations list
│   └── ChatWindow.jsx     # Chat window with messages
├── components/            # Reusable components
│   ├── ChatMessage.jsx    # Message bubble with actions
│   └── ChatInput.jsx      # Message input with typing indicator
├── App.jsx                # Main app with routing
├── main.jsx               # React DOM entry point
├── App.css                # Global styles
└── index.css              # Tailwind + custom styles
```

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 3. Build for Production

```bash
npm run build
```

## Configuration

### Backend Connection

The frontend expects the backend to be running on `http://localhost:8080` with the following configuration:

1. **REST API**: `http://localhost:8080/api/chat`
2. **Socket.IO**: `http://localhost:8080/chat` with auth token in headers

Update these URLs in:
- `/src/api/index.js` - `API_BASE_URL`
- `/src/socket/index.js` - `SOCKET_URL`

## Usage

### 1. Login

- Navigate to the login page
- Enter any email and password (demo mode)
- JWT token is stored in localStorage

### 2. Conversations List

- View all conversations
- Search conversations by name or message
- Create new direct or group conversations
- Archive/unarchive conversations
- Mute/unmute notifications
- Delete conversations
- View unread message count

### 3. Chat Window

- Load messages for selected conversation
- Send messages via Socket.IO (with REST fallback)
- Edit and delete own messages
- Search messages in conversation
- See typing indicators
- View read receipts
- Block/unblock users (direct chats)
- Auto-scroll to latest messages

### 4. Real-Time Features

**Socket.IO Events:**

**Client → Server:**
- `send_message` - Send a message
- `join_conversation` - Join a conversation room
- `user_typing` - Notify typing
- `mark_message_read` - Mark message as read
- `delete_message` - Delete a message
- `edit_message` - Edit a message
- `block_user` - Block a user
- `unblock_user` - Unblock a user

**Server → Client:**
- `connection_success` - Connection established
- `new_message` - New message received
- `typing_indicator` - User typing
- `message_read` - Message read by recipient
- `message_deleted` - Message deleted
- `message_edited` - Message edited
- `user_online` - User came online
- `user_offline` - User went offline
- `socket_error` - Socket error

## API Endpoints

### Conversations

```
GET /api/chat/conversations                  # List all
POST /api/chat/conversations/direct          # Create direct
POST /api/chat/conversations/group           # Create group
GET /api/chat/conversations/:id/messages     # Get messages
PUT /api/chat/conversations/:id/mark-read    # Mark read
GET /api/chat/conversations/:id/unread-count # Unread count
PUT /api/chat/conversations/:id/archive      # Archive
PUT /api/chat/conversations/:id/unarchive    # Unarchive
PUT /api/chat/conversations/:id/mute         # Mute
PUT /api/chat/conversations/:id/unmute       # Unmute
DELETE /api/chat/conversations/:id           # Delete
GET /api/chat/conversations/:id/search?q=    # Search
```

### Messages

```
POST /api/chat/messages                      # Send (REST fallback)
```

### Blocking

```
POST /api/chat/block                         # Block user
POST /api/chat/unblock                       # Unblock user
GET /api/chat/blocked-users                  # List blocked
```

## Context Hooks

### useAuth()

```javascript
const { user, token, loading, login, logout, isAuthenticated } = useAuth();
```

### useChat()

```javascript
const {
  conversations,
  activeConversation,
  messages,
  typingUsers,
  readReceipts,
  loading,
  error,
  setConversations,
  setActiveConversation,
  addMessage,
  updateMessage,
  deleteMessage,
} = useChat();
```

## Authentication Flow

1. User enters credentials on Login page
2. `login()` stores JWT token and user data in localStorage
3. `initSocket()` establishes Socket.IO connection with token
4. Protected routes check `isAuthenticated` status
5. On logout, token is cleared and socket disconnects

## State Management

### AuthContext
- Persists JWT token and user data
- Provides `login()` and `logout()` methods
- Hydrates from localStorage on app load

### ChatContext
- Manages conversations list
- Active conversation selection
- Messages for current conversation
- Typing indicators
- Read receipts
- Uses reducer pattern for complex state updates
- Auto-subscribes to Socket.IO events

## Error Handling

- API errors displayed in snackbar
- Socket connection errors logged to console
- Fallback to REST API if Socket.IO fails
- Graceful reconnection with exponential backoff

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers with ES2020 support

## Development Tips

1. **Test with Mock Data**: Login page accepts any credentials
2. **Debug Socket Events**: Check browser DevTools Network tab
3. **localStorage**: User data and token persist across sessions
4. **Hot Reload**: Vite provides instant HMR
5. **Component Testing**: Each component is modular and independently testable

## Production Deployment

```bash
npm run build
# Deploy dist/ folder to your hosting
```

### Environment Variables (for future use)

Create `.env` file:
```
VITE_API_BASE_URL=https://your-backend.com/api/chat
VITE_SOCKET_URL=https://your-backend.com/chat
```

Update API and Socket URLs to use these variables.

## Troubleshooting

### Socket.IO not connecting
- Check backend is running on port 8080
- Verify CORS is enabled on backend
- Check browser console for errors

### Messages not sending
- Verify Socket.IO is connected
- Check token is valid in localStorage
- Try REST API fallback

### Styling issues
- Ensure Tailwind CSS is properly configured
- Check browser DevTools for CSS conflicts
- Clear browser cache

## Dependencies

- **react** - UI library
- **react-router-dom** - Client-side routing
- **socket.io-client** - Real-time communication
- **axios** - HTTP client
- **tailwindcss** - Utility-first CSS
- **vite** - Build tool

## License

MIT

## Support

For issues or questions, refer to backend API documentation and Socket.IO docs.

