# 🎯 React Chat Frontend - Quick Reference Card

## 🚀 Getting Started (30 seconds)

```bash
npm install
npm run dev
# Open http://localhost:5173
```

---

## 📦 What's Included

| Feature | File | Status |
|---------|------|--------|
| **Authentication** | `context/AuthContext.jsx` | ✅ Done |
| **Chat State** | `context/ChatContext.jsx` | ✅ Done |
| **Login Page** | `pages/Login.jsx` | ✅ Done |
| **Conversations** | `pages/Conversations.jsx` | ✅ Done |
| **Chat Window** | `pages/ChatWindow.jsx` | ✅ Done |
| **Message Component** | `components/ChatMessage.jsx` | ✅ Done |
| **Input Component** | `components/ChatInput.jsx` | ✅ Done |
| **REST API Client** | `api/index.js` | ✅ Done |
| **Socket.IO Client** | `socket/index.js` | ✅ Done |
| **Routing** | `App.jsx` | ✅ Done |
| **Styling** | TailwindCSS + custom CSS | ✅ Done |

---

## 🎮 Core Hooks

### useAuth()
```javascript
const { user, token, login, logout, isAuthenticated } = useAuth();
```

### useChat()
```javascript
const {
  conversations,
  activeConversation,
  messages,
  typingUsers,
  loading,
  error,
  setConversations,
  addMessage,
  updateMessage,
  deleteMessage,
} = useChat();
```

---

## 📡 API Usage

### REST Calls
```javascript
import { conversationAPI, messageAPI, blockAPI } from '@/api';

// Conversations
await conversationAPI.getAll();
await conversationAPI.getMessages(id);
await conversationAPI.archive(id);

// Messages
await messageAPI.send(conversationId, content);

// Blocking
await blockAPI.blockUser(userId);
```

### Socket Events
```javascript
import { socketEmit, socketOn } from '@/socket';

// Emit
socketEmit.sendMessage({ conversationId, content });
socketEmit.userTyping(conversationId);

// Listen
socketOn.onNewMessage((msg) => console.log(msg));
socketOn.onTypingIndicator((data) => console.log(data));
```

---

## 🎨 Component Usage

### ChatMessage
```jsx
<ChatMessage
  message={msg}
  isOwn={msg.senderId === userId}
  onDelete={(id) => handleDelete(id)}
  onEdit={(id, updates) => handleEdit(id, updates)}
/>
```

### ChatInput
```jsx
<ChatInput
  conversationId={id}
  onSend={(content) => handleSend(content)}
  disabled={loading}
/>
```

---

## 🔌 Backend URLs

```javascript
// Update these to match your backend:

// src/api/index.js
const API_BASE_URL = 'http://localhost:8080/api/chat';

// src/socket/index.js
const SOCKET_URL = 'http://localhost:8080/chat';
```

---

## 📋 File Checklist

```
✅ src/api/index.js
✅ src/socket/index.js
✅ src/context/AuthContext.jsx
✅ src/context/ChatContext.jsx
✅ src/pages/Login.jsx
✅ src/pages/Conversations.jsx
✅ src/pages/ChatWindow.jsx
✅ src/components/ChatMessage.jsx
✅ src/components/ChatInput.jsx
✅ src/App.jsx
✅ src/main.jsx
✅ src/App.css
✅ src/index.css
✅ tailwind.config.js
✅ postcss.config.js
✅ package.json
```

---

## 🔐 Authentication Setup

```javascript
// Current: Demo mode (any email/password)
// Change in src/pages/Login.jsx:

const response = await fetch('http://localhost:8080/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});

const { token, user } = await response.json();
login(user, token);
```

---

## 🛠️ Common Tasks

### Add a new page
```jsx
// 1. Create src/pages/NewPage.jsx
// 2. Add route in src/App.jsx
<Route path="/new-page" element={<ProtectedRoute><NewPage /></ProtectedRoute>} />
```

### Add a new component
```jsx
// 1. Create src/components/NewComponent.jsx
// 2. Import and use in pages
import NewComponent from '@/components/NewComponent';
```

### Handle new Socket event
```jsx
// In component:
useEffect(() => {
  socketOn.onEventName((data) => {
    // Handle event
  });
  return () => {
    socketOff.offEventName();
  };
}, []);
```

---

## 📊 Project Stats

- **Total Lines of Code**: ~1,500
- **Components**: 7 (pages + components)
- **Contexts**: 2 (Auth + Chat)
- **Socket Events**: 16 (8 emit + 8 listen)
- **REST Endpoints**: 13
- **Dependencies**: 9

---

## ✨ Key Features

| Feature | Implementation |
|---------|-----------------|
| Real-time Messages | Socket.IO |
| Authentication | JWT + localStorage |
| Message Editing | Socket.IO + Context |
| Message Deletion | Socket.IO + Context |
| Typing Indicator | Socket.IO |
| Read Receipts | Socket.IO |
| Conversation Search | REST API |
| Message Search | REST API |
| Block Users | Socket.IO + REST |
| Typing UI | Animated dots |
| Responsive | Tailwind breakpoints |

---

## 🎯 Next Steps

1. ✅ Install dependencies (`npm install`)
2. ✅ Start dev server (`npm run dev`)
3. ✅ Open http://localhost:5173
4. ✅ Login with any credentials
5. ✅ Test real-time features
6. ✅ Customize for your backend
7. ✅ Deploy to production

---

## 📞 Need Help?

- Check **SETUP.md** for detailed setup
- Check **IMPLEMENTATION.md** for architecture
- Check **README.md** for complete docs
- Check browser **DevTools** for errors
- Check backend **logs** for API issues

---

## 🚀 Ready to Deploy?

```bash
npm run build
# Deploy dist/ folder to:
# - Vercel
# - Netlify
# - GitHub Pages
# - Your own server
```

---

**Happy Coding! 💻**
