import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { conversationAPI, blockAPI } from '../api';
import { socketEmit } from '../socket';

const Conversations = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    conversations,
    setConversations,
    setActiveConversation,
    loading,
    setLoading,
    error,
    setError,
    blockedUsers,
    setBlockedUsers,
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newConversationType, setNewConversationType] = useState('direct');
  const [newParticipantId, setNewParticipantId] = useState('');
  const [groupName, setGroupName] = useState('');

  useEffect(() => {
    fetchConversations();
    fetchBlockedUsers();
  }, []);

  const fetchConversations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await conversationAPI.getAll();
      // Ensure data is always an array (defensive programming)
      let conversationList = Array.isArray(data) ? data : [];
      
      // Normalize conversations - ensure they have a name property
      conversationList = conversationList.map(conv => ({
        ...conv,
        // Create name from participants if not present
        name: conv.name || (conv.type === 'direct' 
          ? (Array.isArray(conv.participants) 
              ? conv.participants.map(p => p.firstName || p.name || p._id).join(', ')
              : 'Direct Message')
          : conv.groupName || 'Group'),
        // Ensure id property exists (map _id to id)
        id: conv.id || conv._id,
        // Default values for optional fields
        lastMessage: conv.lastMessage || 'No messages yet',
        lastMessageTime: conv.lastMessageTime || new Date().toISOString(),
        unreadCount: conv.unreadCount || 0,
        archived: conv.archived || false,
        muted: conv.muted || false,
      }));
      
      setConversations(conversationList);
    } catch (err) {
      const errorMsg = err?.message || 'Failed to fetch conversations';
      setError(errorMsg);
      setConversations([]); // Fallback to empty array
      console.error('Fetch conversations error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBlockedUsers = async () => {
    try {
      const data = await blockAPI.getBlockedUsers();
      // Ensure data is always an array
      const blockedList = Array.isArray(data) ? data : [];
      setBlockedUsers(blockedList);
    } catch (err) {
      console.error('Failed to fetch blocked users:', err);
      setBlockedUsers([]); // Fallback to empty array
    }
  };

  const handleSelectConversation = (conversation) => {
    setActiveConversation(conversation);
    socketEmit.joinConversation(conversation.id);
    navigate(`/chat/${conversation.id}`);
  };

  const handleCreateConversation = async () => {
    try {
      // Validate inputs
      if (newConversationType === 'direct' && !newParticipantId.trim()) {
        setError('Please enter a participant ID');
        return;
      }
      if (newConversationType === 'group' && !groupName.trim()) {
        setError('Please enter a group name');
        return;
      }

      setError(null);
      let response;

      if (newConversationType === 'direct') {
        console.log('Creating direct conversation with participantId:', newParticipantId);
        response = await conversationAPI.createDirect(newParticipantId);
      } else {
        const members = groupName.split(',').map((m) => m.trim());
        console.log('Creating group conversation with name:', groupName, 'members:', members);
        response = await conversationAPI.createGroup(groupName, members);
      }

      console.log('API Response:', response);

      // Handle response - could be array or object
      let newConv = Array.isArray(response) ? response[0] : response;
      
      console.log('New conversation to add:', newConv);

      // Ensure we have a valid conversation object
      // Backend returns _id, but we need to map it to id
      const conversationId = newConv?._id || newConv?.id;
      if (!conversationId) {
        console.error('Invalid conversation response:', newConv);
        setError('Failed to create conversation - invalid response from server');
        return;
      }

      // Normalize the conversation object
      const normalizedConv = {
        ...newConv,
        id: conversationId, // Ensure id property exists
        // Create name from participants if not present
        name: newConv.name || (newConv.type === 'direct'
          ? (Array.isArray(newConv.participants)
              ? newConv.participants.map(p => p.firstName || p.name || p._id).join(', ')
              : 'Direct Message')
          : newConv.groupName || 'Group'),
        // Default values
        lastMessage: newConv.lastMessage || 'No messages yet',
        lastMessageTime: newConv.lastMessageTime || new Date().toISOString(),
        unreadCount: newConv.unreadCount || 0,
        archived: newConv.archived || false,
        muted: newConv.muted || false,
      };

      // Add to conversations list
      const updatedConversations = [...conversations, normalizedConv];
      console.log('Updated conversations list:', updatedConversations);
      
      setConversations(updatedConversations);
      setShowCreateDialog(false);
      setNewParticipantId('');
      setGroupName('');
      setNewConversationType('direct');
      
      // Refresh to make sure we have latest data
      await fetchConversations();
    } catch (err) {
      const errorMsg = err?.message || 'Failed to create conversation';
      setError(errorMsg);
      console.error('Create conversation error:', err);
    }
  };

  const handleDeleteConversation = async (conversationId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this conversation?')) return;

    try {
      await conversationAPI.delete(conversationId);
      setConversations(
        conversations.filter((conv) => conv.id !== conversationId)
      );
    } catch (err) {
      setError(err.message || 'Failed to delete conversation');
    }
  };

  const handleArchiveConversation = async (conversationId, e, archived) => {
    e.stopPropagation();
    try {
      if (archived) {
        await conversationAPI.unarchive(conversationId);
      } else {
        await conversationAPI.archive(conversationId);
      }

      setConversations(
        conversations.map((conv) =>
          conv.id === conversationId
            ? { ...conv, archived: !archived }
            : conv
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update conversation');
    }
  };

  const handleMuteConversation = async (conversationId, e, muted) => {
    e.stopPropagation();
    try {
      if (muted) {
        await conversationAPI.unmute(conversationId);
      } else {
        await conversationAPI.mute(conversationId);
      }

      setConversations(
        conversations.map((conv) =>
          conv.id === conversationId
            ? { ...conv, muted: !muted }
            : conv
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update conversation');
    }
  };

  const filteredConversations = Array.isArray(conversations)
    ? conversations.filter((conv) =>
        (conv.name && conv.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (conv.lastMessage && conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Chats</h1>
            <p className="text-sm text-gray-500">{user?.name}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowCreateDialog(true)}
              className="p-2 hover:bg-gray-100 rounded-full transition"
              title="New conversation"
            >
              ✎
            </button>
            <button
              onClick={logout}
              className="p-2 hover:bg-red-100 text-red-600 rounded-full transition"
              title="Logout"
            >
              🚪
            </button>
          </div>
        </div>

        <input
          type="text"
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 m-4 rounded">
          {error}
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Loading conversations...</p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-lg mb-2">No conversations yet</p>
            <button
              onClick={() => setShowCreateDialog(true)}
              className="text-blue-500 hover:text-blue-700"
            >
              Start a conversation
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => handleSelectConversation(conversation)}
                className="p-4 hover:bg-gray-50 cursor-pointer transition group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {conversation.name}
                      </h3>
                      {conversation.muted && (
                        <span title="Muted">🔇</span>
                      )}
                      {conversation.archived && (
                        <span title="Archived">📦</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 truncate mt-1">
                      {conversation.lastMessage}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs text-gray-500">
                      {new Date(conversation.lastMessageTime).toLocaleTimeString(
                        [],
                        { hour: '2-digit', minute: '2-digit' }
                      )}
                    </span>

                    {conversation.unreadCount > 0 && (
                      <span className="bg-blue-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={(e) =>
                      handleArchiveConversation(
                        conversation.id,
                        e,
                        conversation.archived
                      )
                    }
                    className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded transition"
                    title={conversation.archived ? 'Unarchive' : 'Archive'}
                  >
                    {conversation.archived ? '📦' : '📫'}
                  </button>
                  <button
                    onClick={(e) =>
                      handleMuteConversation(conversation.id, e, conversation.muted)
                    }
                    className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded transition"
                    title={conversation.muted ? 'Unmute' : 'Mute'}
                  >
                    {conversation.muted ? '🔊' : '🔇'}
                  </button>
                  <button
                    onClick={(e) => handleDeleteConversation(conversation.id, e)}
                    className="text-xs px-2 py-1 bg-red-200 hover:bg-red-300 text-red-700 rounded transition"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Conversation Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h2 className="text-xl font-bold mb-4">New Conversation</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={newConversationType}
                  onChange={(e) => setNewConversationType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="direct">Direct</option>
                  <option value="group">Group</option>
                </select>
              </div>

              {newConversationType === 'direct' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Participant ID
                  </label>
                  <input
                    type="text"
                    value={newParticipantId}
                    onChange={(e) => setNewParticipantId(e.target.value)}
                    placeholder="Enter participant ID"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Group Name
                  </label>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Enter group name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => {
                  setShowCreateDialog(false);
                  setNewParticipantId('');
                  setGroupName('');
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateConversation}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Conversations;
