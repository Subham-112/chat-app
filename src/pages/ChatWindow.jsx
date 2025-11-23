import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { conversationAPI, blockAPI, messageAPI } from '../api';
import { socketEmit } from '../socket';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';

const ChatWindow = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    activeConversation,
    messages,
    setMessages,
    addMessage,
    updateMessage,
    deleteMessage,
    typingUsers,
    loading,
    setLoading,
    error,
    setError,
    blockedUsers,
    setBlockedUsers,
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return;
    fetchMessages();
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await conversationAPI.getMessages(conversationId);
      // API already extracts data, response is the array/data directly
      const messageList = Array.isArray(response) ? response : [];
      setMessages(messageList);
      await conversationAPI.markAsRead(conversationId);
    } catch (err) {
      setError(err.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (content) => {
    try {
      // Try socket first
      socketEmit.sendMessage({
        conversationId,
        content,
        timestamp: new Date().toISOString(),
      });

      // Also send via REST as fallback
      await messageAPI.send(conversationId, content);
    } catch (err) {
      setError(err.message || 'Failed to send message');
    }
  };

  const handleSearchMessages = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await conversationAPI.searchMessages(
        conversationId,
        searchQuery
      );
      // API already extracts data
      const results = Array.isArray(response) ? response : [];
      setSearchResults(results);
    } catch (err) {
      setError(err.message || 'Failed to search messages');
    }
  };

  const handleBlockUser = async (userId) => {
    try {
      await blockAPI.blockUser(userId);
      socketEmit.blockUser(userId);
      setBlockedUsers([...blockedUsers, userId]);
      setShowUserMenu(false);
    } catch (err) {
      setError(err.message || 'Failed to block user');
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await blockAPI.unblockUser(userId);
      socketEmit.unblockUser(userId);
      setBlockedUsers(blockedUsers.filter((id) => id !== userId));
    } catch (err) {
      setError(err.message || 'Failed to unblock user');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!activeConversation) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <p className="text-gray-500">Select a conversation to start</p>
      </div>
    );
  }

  const typingUsersList = Object.entries(typingUsers)
    .filter(([, isTyping]) => isTyping)
    .map(([userId]) => userId)
    .join(', ');

  const displayedMessages = searchResults.length > 0 ? searchResults : messages;

  // Normalize messages to ensure id property
  const normalizedMessages = Array.isArray(displayedMessages) 
    ? displayedMessages.map(msg => ({
        ...msg,
        id: msg.id || msg._id,
        senderId: msg.senderId || msg.sender?._id,
        timestamp: msg.timestamp || msg.createdAt,
        senderName: msg.senderName || msg.sender?.firstName || 'Unknown',
      }))
    : [];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/conversations')}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              ← Back
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {activeConversation.name}
              </h2>
              <p className="text-xs text-gray-500">
                {activeConversation.type === 'group' ? 'Group' : 'Direct'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="Search messages"
            >
              🔍
            </button>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="p-2 hover:bg-gray-100 rounded-lg transition relative"
              title="Options"
            >
              ⋮

              {showUserMenu && (
                <div className="absolute right-0 top-full bg-white border border-gray-300 rounded shadow-lg z-10 min-w-max">
                  {activeConversation.type === 'direct' && (
                    <>
                      {blockedUsers.includes(activeConversation.participantId) ? (
                        <button
                          onClick={() =>
                            handleUnblockUser(activeConversation.participantId)
                          }
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                        >
                          Unblock User
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            handleBlockUser(activeConversation.participantId)
                          }
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                        >
                          Block User
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && (
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearchMessages();
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button
              onClick={handleSearchMessages}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              Search
            </button>
            <button
              onClick={() => {
                setShowSearch(false);
                setSearchQuery('');
                setSearchResults([]);
              }}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mx-4 mt-4 rounded">
          {error}
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Loading messages...</p>
          </div>
        ) : displayedMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">
              {searchResults.length === 0 && searchQuery
                ? 'No messages found'
                : 'No messages yet'}
            </p>
          </div>
        ) : (
          normalizedMessages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.senderId === user?.id ? 'justify-end' : 'justify-start'
              }`}
            >
              <ChatMessage
                message={message}
                isOwn={message.senderId === user?.id}
                onDelete={deleteMessage}
                onEdit={updateMessage}
                readBy={message.readBy || []}
                currentUserId={user?.id}
              />
            </div>
          ))
        )}

        {/* Typing Indicator */}
        {typingUsersList && (
          <div className="flex items-center gap-2 text-gray-500 text-sm">
            <span>{typingUsersList}</span>
            <div className="typing-indicator">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <ChatInput
        conversationId={conversationId}
        onSend={handleSendMessage}
        disabled={loading}
      />
    </div>
  );
};

export default ChatWindow;
