import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Forward,
  X,
  Search,
  Check,
  User,
  Users,
  Loader2,
  CornerDownRight,
  ShieldAlert,
} from 'lucide-react';
import API from '../services/api';

/**
 * WhatsApp-style Forward Message Modal
 * Allows searching and selecting one or multiple contacts to forward a message to,
 * displaying a preview of the original message, contact avatars, online indicators,
 * and loading / success feedback.
 */
const ForwardMessageModal = ({
  isOpen,
  onClose,
  message,
  currentUser,
  contacts = [],
  conversations = [],
  onlineUsers = [],
  onForwardSuccess,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [isForwarding, setIsForwarding] = useState(false);
  const searchInputRef = useRef(null);

  // Reset state whenever modal opens or message changes
  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setSelectedUserIds([]);
      setIsForwarding(false);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, message?._id]);

  // Handle Escape key to cancel
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isForwarding) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isForwarding, onClose]);

  // Filter contacts based on search term
  const filteredContacts = useMemo(() => {
    if (!contacts || contacts.length === 0) return [];
    const term = searchTerm.trim().toLowerCase();
    return contacts.filter((c) => {
      // Exclude current logged in user from list of recipients
      if (c._id === currentUser?._id) return false;
      if (!term) return true;
      const usernameMatch = c.username?.toLowerCase().includes(term);
      const emailMatch = c.email?.toLowerCase().includes(term);
      return usernameMatch || emailMatch;
    });
  }, [contacts, searchTerm, currentUser?._id]);

  // Toggle selection of a recipient contact
  const toggleContactSelection = (userId) => {
    if (isForwarding) return;
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  // Select all visible filtered contacts
  const handleSelectAll = () => {
    if (isForwarding) return;
    const allFilteredIds = filteredContacts.map((c) => c._id);
    const allSelected = allFilteredIds.every((id) => selectedUserIds.includes(id));
    if (allSelected) {
      setSelectedUserIds((prev) => prev.filter((id) => !allFilteredIds.includes(id)));
    } else {
      setSelectedUserIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
    }
  };

  // Perform message forwarding to all selected contacts
  const handleForward = async () => {
    if (selectedUserIds.length === 0 || !message || isForwarding) return;
    setIsForwarding(true);

    try {
      const forwardedMessages = [];
      const affectedConvIds = [];

      for (const recipientId of selectedUserIds) {
        // 1. Check if conversation already exists with this recipient
        let targetConv = conversations.find((c) =>
          !c.isGroup &&
          c.participants?.some((p) => (p._id || p).toString() === recipientId.toString())
        );

        let convId = targetConv?._id;

        // If no conversation exists yet, create it
        if (!convId) {
          const convRes = await API.post('/conversations', { recipientId });
          convId = convRes.data?.data?._id;
        }

        if (convId) {
          affectedConvIds.push(convId);

          // 2. Send the forwarded message using standard messages API
          const msgRes = await API.post('/messages', {
            conversationId: convId,
            text: message.text,
            isForwarded: true,
            forwardedFrom: message._id,
          });

          if (msgRes.data?.data) {
            forwardedMessages.push(msgRes.data.data);
          }
        }
      }

      const count = selectedUserIds.length;
      if (onShowToast) {
        onShowToast(
          `Message forwarded to ${count} contact${count > 1 ? 's' : ''}!`,
          'success'
        );
      }

      if (onForwardSuccess) {
        onForwardSuccess(affectedConvIds, forwardedMessages);
      }

      onClose();
    } catch (err) {
      console.error('Error forwarding message:', err);
      if (onShowToast) {
        onShowToast(
          'Failed to forward message: ' + (err.response?.data?.message || err.message),
          'error'
        );
      }
    } finally {
      setIsForwarding(false);
    }
  };

  if (!isOpen || !message) return null;

  const originalSenderName =
    message.sender?._id === currentUser?._id
      ? 'You'
      : message.sender?.username || 'User';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm">
        {/* Modal Backdrop click to close */}
        <div
          className="fixed inset-0"
          onClick={() => {
            if (!isForwarding) onClose();
          }}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-md bg-[#182229] border border-[#222e35] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] z-10"
        >
          {/* ──── Header ──── */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#111b21] border-b border-[#222e35]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#00a884]/10 border border-[#00a884]/25 text-[#00a884]">
                <Forward className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm sm:text-base tracking-wide flex items-center gap-1.5 leading-tight">
                  Forward Message
                </h3>
                <p className="text-[11px] text-[#8696a0] mt-0.5">
                  Share this message with one or more contacts
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isForwarding}
              className="p-1.5 text-[#8696a0] hover:text-white rounded-lg hover:bg-[#202c33] transition-colors disabled:opacity-40"
              title="Cancel (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ──── Original Message Preview ──── */}
          <div className="p-4 bg-[#111b21]/70 border-b border-[#222e35]">
            <div className="text-[10px] uppercase font-bold text-[#8696a0] tracking-wider mb-1.5 flex items-center gap-1">
              <CornerDownRight className="w-3 h-3 text-[#00a884]" />
              <span>Original Message Preview</span>
            </div>
            <div className="p-3 rounded-xl bg-[#111b21] border border-[#222e35] border-l-4 border-l-[#00a884] shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#00a884] mb-1">
                <span>{originalSenderName}</span>
                {message.createdAt && (
                  <span className="text-[10px] text-[#8696a0] font-normal">
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#cfd9df] line-clamp-3 break-words whitespace-pre-wrap leading-relaxed">
                {message.text}
              </p>
            </div>
          </div>

          {/* ──── Search Bar & Selection Counter ──── */}
          <div className="p-3.5 border-b border-[#222e35] space-y-2.5">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8696a0]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search contacts by name or email..."
                className="w-full pl-10 pr-9 py-2 rounded-xl bg-[#111b21] border border-[#222e35] text-xs text-white placeholder-[#8696a0] focus:outline-none focus:border-[#00a884]/60 transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8696a0] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Selection Toolbar */}
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="text-[#8696a0] text-[11px]">
                {selectedUserIds.length > 0 ? (
                  <span className="text-[#00a884] font-semibold">
                    {selectedUserIds.length} contact{selectedUserIds.length > 1 ? 's' : ''} selected
                  </span>
                ) : (
                  'Select recipients below'
                )}
              </span>

              {filteredContacts.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-[11px] text-[#00a884] hover:underline font-medium"
                >
                  {filteredContacts.every((c) => selectedUserIds.includes(c._id))
                    ? 'Deselect All'
                    : 'Select All'}
                </button>
              )}
            </div>
          </div>

          {/* ──── Contacts List ──── */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-64 sm:max-h-72 scrollbar-thin">
            {filteredContacts.length > 0 ? (
              filteredContacts.map((contact) => {
                const isSelected = selectedUserIds.includes(contact._id);
                const isOnline = onlineUsers.includes(contact._id) || contact.isAi;

                return (
                  <div
                    key={contact._id}
                    onClick={() => toggleContactSelection(contact._id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all select-none ${
                      isSelected
                        ? 'bg-[#00a884]/15 border border-[#00a884]/30'
                        : 'hover:bg-[#202c33] border border-transparent'
                    }`}
                  >
                    {/* Left: Avatar + Details */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative flex-shrink-0">
                        <img
                          src={
                            contact.avatar ||
                            `https://api.dicebear.com/7.x/bottts/svg?seed=${contact.username}`
                          }
                          alt={contact.username}
                          className="w-10 h-10 rounded-full bg-[#111b21] object-cover"
                        />
                        {isOnline && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#182229]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-semibold text-white truncate">
                            {contact.username}
                          </h4>
                          {contact.isAi && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-sky-400 font-semibold">
                              AI
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#8696a0] truncate mt-0.5">
                          {isOnline ? (
                            <span className="text-emerald-400 font-medium">Online</span>
                          ) : (
                            contact.email || 'Offline'
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Right: Checkbox indicator */}
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all flex-shrink-0 ml-2 ${
                        isSelected
                          ? 'bg-[#00a884] text-white shadow-sm'
                          : 'border border-[#374248] bg-[#111b21]'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center space-y-2">
                <Users className="w-8 h-8 text-[#8696a0]/40 mx-auto" />
                <p className="text-xs text-[#8696a0]">
                  {searchTerm
                    ? `No contacts found matching "${searchTerm}"`
                    : 'No contacts available to forward to.'}
                </p>
              </div>
            )}
          </div>

          {/* ──── Footer Actions ──── */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#111b21] border-t border-[#222e35]">
            <button
              type="button"
              onClick={onClose}
              disabled={isForwarding}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8696a0] hover:text-white bg-[#182229] hover:bg-[#202c33] border border-[#222e35] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleForward}
              disabled={selectedUserIds.length === 0 || isForwarding}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#00a884] hover:bg-[#00a884]/90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none transition-all shadow-md cursor-pointer"
            >
              {isForwarding ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Forwarding...</span>
                </>
              ) : (
                <>
                  <Forward className="w-4 h-4" />
                  <span>
                    Forward {selectedUserIds.length > 0 ? `(${selectedUserIds.length})` : ''}
                  </span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ForwardMessageModal;
