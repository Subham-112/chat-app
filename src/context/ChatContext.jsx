import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { getSocket, isSocketConnected, socketOn, socketOff } from '../socket';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

const initialState = {
  conversations: [],
  activeConversation: null,
  messages: [],
  typingUsers: {},
  readReceipts: {},
  loading: false,
  error: null,
  searchResults: [],
  blockedUsers: [],
};

const chatReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CONVERSATIONS':
      return { ...state, conversations: action.payload };

    case 'SET_ACTIVE_CONVERSATION':
      return { ...state, activeConversation: action.payload, messages: [] };

    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };

    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };

    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.id ? { ...msg, ...action.payload.updates } : msg
        ),
      };

    case 'DELETE_MESSAGE':
      return {
        ...state,
        messages: state.messages.filter((msg) => msg.id !== action.payload),
      };

    case 'SET_TYPING_INDICATOR':
      return {
        ...state,
        typingUsers: {
          ...state.typingUsers,
          [action.payload.userId]: action.payload.isTyping,
        },
      };

    case 'CLEAR_TYPING_INDICATOR':
      return {
        ...state,
        typingUsers: {},
      };

    case 'ADD_READ_RECEIPT':
      return {
        ...state,
        readReceipts: {
          ...state.readReceipts,
          [action.payload.messageId]: action.payload,
        },
      };

    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload };

    case 'SET_BLOCKED_USERS':
      return { ...state, blockedUsers: action.payload };

    case 'UPDATE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.map((conv) =>
          conv.id === action.payload.id ? { ...conv, ...action.payload.updates } : conv
        ),
      };

    case 'RESET':
      return initialState;

    default:
      return state;
  }
};

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const { socketInitialized } = useAuth();

  // Attach socket listeners when socket is ready
  useEffect(() => {
    // Only attach listeners if socket is connected
    if (!socketInitialized || !isSocketConnected()) {
      return;
    }

    const socket = getSocket();
    if (!socket) {
      return;
    }

    // Message handlers
    const handleNewMessage = (message) => {
      if (message.conversationId === state.activeConversation?.id) {
        dispatch({ type: 'ADD_MESSAGE', payload: message });
      }
    };

    const handleTypingIndicator = ({ userId, isTyping, conversationId }) => {
      if (conversationId === state.activeConversation?.id) {
        dispatch({
          type: 'SET_TYPING_INDICATOR',
          payload: { userId, isTyping },
        });
      }
    };

    const handleMessageRead = ({ messageId, userId, conversationId }) => {
      if (conversationId === state.activeConversation?.id) {
        dispatch({
          type: 'ADD_READ_RECEIPT',
          payload: { messageId, userId, conversationId },
        });
      }
    };

    const handleMessageDeleted = ({ messageId, conversationId }) => {
      if (conversationId === state.activeConversation?.id) {
        dispatch({ type: 'DELETE_MESSAGE', payload: messageId });
      }
    };

    const handleMessageEdited = ({ messageId, content, conversationId }) => {
      if (conversationId === state.activeConversation?.id) {
        dispatch({
          type: 'UPDATE_MESSAGE',
          payload: { id: messageId, updates: { content, edited: true } },
        });
      }
    };

    // Attach listeners
    socket.on('new_message', handleNewMessage);
    socket.on('typing_indicator', handleTypingIndicator);
    socket.on('message_read', handleMessageRead);
    socket.on('message_deleted', handleMessageDeleted);
    socket.on('message_edited', handleMessageEdited);

    // Cleanup listeners on unmount or conversation change
    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('typing_indicator', handleTypingIndicator);
      socket.off('message_read', handleMessageRead);
      socket.off('message_deleted', handleMessageDeleted);
      socket.off('message_edited', handleMessageEdited);
    };
  }, [socketInitialized, state.activeConversation?.id]);

  // Cleanup typing indicators when switching conversations
  useEffect(() => {
    dispatch({ type: 'CLEAR_TYPING_INDICATOR' });
  }, [state.activeConversation?.id]);

  const setConversations = useCallback((conversations) => {
    dispatch({ type: 'SET_CONVERSATIONS', payload: conversations });
  }, []);

  const setActiveConversation = useCallback((conversation) => {
    dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conversation });
  }, []);

  const setMessages = useCallback((messages) => {
    dispatch({ type: 'SET_MESSAGES', payload: messages });
  }, []);

  const addMessage = useCallback((message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const updateMessage = useCallback((id, updates) => {
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id, updates } });
  }, []);

  const deleteMessage = useCallback((messageId) => {
    dispatch({ type: 'DELETE_MESSAGE', payload: messageId });
  }, []);

  const setTypingIndicator = useCallback((userId, isTyping) => {
    dispatch({ type: 'SET_TYPING_INDICATOR', payload: { userId, isTyping } });
  }, []);

  const addReadReceipt = useCallback((messageId, userId, conversationId) => {
    dispatch({
      type: 'ADD_READ_RECEIPT',
      payload: { messageId, userId, conversationId },
    });
  }, []);

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const setSearchResults = useCallback((results) => {
    dispatch({ type: 'SET_SEARCH_RESULTS', payload: results });
  }, []);

  const setBlockedUsers = useCallback((users) => {
    dispatch({ type: 'SET_BLOCKED_USERS', payload: users });
  }, []);

  const updateConversation = useCallback((id, updates) => {
    dispatch({ type: 'UPDATE_CONVERSATION', payload: { id, updates } });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const value = {
    ...state,
    setConversations,
    setActiveConversation,
    setMessages,
    addMessage,
    updateMessage,
    deleteMessage,
    setTypingIndicator,
    addReadReceipt,
    setLoading,
    setError,
    setSearchResults,
    setBlockedUsers,
    updateConversation,
    reset,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};
