import React, { useState } from 'react';
import { socketEmit } from '../socket';

const ChatMessage = ({
  message,
  isOwn,
  onDelete,
  onEdit,
  readBy,
  currentUserId,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);
  const [showMenu, setShowMenu] = useState(false);

  const handleDelete = () => {
    socketEmit.deleteMessage(message.id, message.conversationId);
    onDelete(message.id);
    setShowMenu(false);
  };

  const handleEdit = () => {
    if (editedContent.trim()) {
      socketEmit.editMessage(
        message.id,
        editedContent,
        message.conversationId
      );
      onEdit(message.id, { content: editedContent, edited: true });
      setIsEditing(false);
      setShowMenu(false);
    }
  };

  const handleMarkAsRead = () => {
    if (!isOwn && !message.read) {
      socketEmit.markMessageRead(message.id, message.conversationId);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className={`message-container ${isOwn ? 'items-end' : 'items-start'}`}
      onMouseEnter={handleMarkAsRead}
    >
      <div className="flex items-end gap-2 group">
        {!isOwn && (
          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-semibold text-gray-700 flex-shrink-0">
            {message.senderName?.[0]?.toUpperCase() || 'U'}
          </div>
        )}

        <div className={`relative ${isOwn ? 'order-2' : 'order-1'}`}>
          {isEditing && isOwn ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                autoFocus
              />
              <button
                onClick={handleEdit}
                className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
              >
                Save
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-2 py-1 bg-gray-300 text-gray-700 rounded text-xs hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="relative">
              <div
                className={`message-bubble-${isOwn ? 'sent' : 'received'} flex flex-col gap-1`}
              >
                {!isOwn && (
                  <p className="text-xs font-semibold opacity-70">
                    {message.senderName}
                  </p>
                )}
                <p className="text-sm">{message.content}</p>
                {message.edited && (
                  <p className="text-xs opacity-70 italic">(edited)</p>
                )}
              </div>

              <div
                className={`text-xs opacity-70 mt-1 ${
                  isOwn ? 'text-right' : 'text-left'
                }`}
              >
                {formatTime(message.timestamp)}
              </div>
            </div>
          )}

          {/* Message Menu */}
          {isOwn && !isEditing && (
            <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 hover:bg-gray-300 rounded"
              >
                ⋮
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full bg-white border border-gray-300 rounded shadow-lg z-10 min-w-max">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Read Receipt */}
      {isOwn && readBy && readBy.length > 0 && (
        <div className="text-xs opacity-50 mt-1 text-right">
          ✓✓ Read by {readBy.length}
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
