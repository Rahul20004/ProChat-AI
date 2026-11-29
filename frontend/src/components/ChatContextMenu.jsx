import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pin,
  PinOff,
  Bell,
  BellOff,
  Mail,
  User,
  Trash2,
  UserX,
} from 'lucide-react';

/**
 * ChatContextMenu
 * Professional, dark-themed context menu for chat profiles in the sidebar.
 * Triggered by clicking the three-dot button (⋮) or right-clicking on a chat item.
 */
const ChatContextMenu = ({
  isOpen,
  x,
  y,
  onClose,
  chat,
  currentUserId,
  onTogglePin,
  onToggleMute,
  onMarkUnread,
  onViewProfile,
  onClearChat,
  onRemoveContact,
}) => {
  const menuRef = useRef(null);
  const [coords, setCoords] = useState({ top: y, left: x });

  const isPinned = chat?.pinnedBy?.some(
    (u) => (u._id || u).toString() === currentUserId?.toString()
  );

  const isMuted = chat?.mutedBy?.some(
    (u) => (u._id || u).toString() === currentUserId?.toString()
  );

  // Viewport collision clamping
  useEffect(() => {
    if (!isOpen) return;

    const calculatePosition = () => {
      const padding = 12;
      const menuWidth = 220;
      const menuHeight = 290;

      const innerWidth = window.innerWidth;
      const innerHeight = window.innerHeight;

      let adjustedLeft = x;
      let adjustedTop = y;

      if (adjustedLeft + menuWidth > innerWidth - padding) {
        adjustedLeft = Math.max(padding, innerWidth - menuWidth - padding);
      }
      if (adjustedLeft < padding) {
        adjustedLeft = padding;
      }

      if (adjustedTop + menuHeight > innerHeight - padding) {
        adjustedTop = Math.max(padding, innerHeight - menuHeight - padding);
      }
      if (adjustedTop < padding) {
        adjustedTop = padding;
      }

      setCoords({ top: adjustedTop, left: adjustedLeft });
    };

    calculatePosition();
  }, [isOpen, x, y]);

  // Close on outside click, escape, or window scroll/resize
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handleScroll = () => {
      onClose();
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', onClose);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', onClose);
    };
  }, [isOpen, onClose]);

  const handleAction = (action) => (e) => {
    e.stopPropagation();
    onClose();
    action?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.94, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: -6 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
          }}
          className="fixed z-50 w-[220px] rounded-2xl bg-[#111b21] border border-[#222e35] shadow-[0_16px_40px_rgba(0,0,0,0.7)] text-[#e9edef] overflow-hidden select-none py-1.5"
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="flex flex-col">
            {/* 1. Pin / Unpin Chat */}
            <button
              type="button"
              onClick={handleAction(onTogglePin)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-[#e9edef] hover:bg-[#1e262c] hover:text-white transition-colors cursor-pointer group"
            >
              {isPinned ? (
                <PinOff className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              ) : (
                <Pin className="w-4 h-4 text-[#8696a0] group-hover:text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              )}
              <span>{isPinned ? 'Unpin Chat' : 'Pin Chat'}</span>
            </button>

            {/* 2. Mute / Unmute Notifications */}
            <button
              type="button"
              onClick={handleAction(onToggleMute)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-[#e9edef] hover:bg-[#1e262c] hover:text-white transition-colors cursor-pointer group"
            >
              {isMuted ? (
                <Bell className="w-4 h-4 text-[#00a884] group-hover:scale-110 transition-transform flex-shrink-0" />
              ) : (
                <BellOff className="w-4 h-4 text-[#8696a0] group-hover:text-white group-hover:scale-110 transition-transform flex-shrink-0" />
              )}
              <span>{isMuted ? 'Unmute Notifications' : 'Mute Notifications'}</span>
            </button>

            {/* 3. Mark as Unread */}
            <button
              type="button"
              onClick={handleAction(onMarkUnread)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-[#e9edef] hover:bg-[#1e262c] hover:text-white transition-colors cursor-pointer group"
            >
              <Mail className="w-4 h-4 text-[#8696a0] group-hover:text-sky-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>Mark as Unread</span>
            </button>

            {/* 4. View Profile */}
            <button
              type="button"
              onClick={handleAction(onViewProfile)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-[#e9edef] hover:bg-[#1e262c] hover:text-white transition-colors cursor-pointer group"
            >
              <User className="w-4 h-4 text-[#8696a0] group-hover:text-[#00a884] group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>View Profile</span>
            </button>
          </div>

          {/* Destructive Actions Divider */}
          <div className="my-1.5 border-t border-[#222e35]" />

          {/* 5. Clear Chat (Destructive) */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={handleAction(onClearChat)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer group"
            >
              <Trash2 className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>Clear Chat</span>
            </button>

            {/* 6. Remove Contact / Conversation (Destructive) */}
            <button
              type="button"
              onClick={handleAction(onRemoveContact)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer group"
            >
              <UserX className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform flex-shrink-0" />
              <span>Remove Contact</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatContextMenu;
