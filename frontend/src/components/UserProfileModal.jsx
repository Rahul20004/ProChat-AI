import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Calendar,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

const UserProfileModal = ({ isOpen, onClose, user, isOnline, onStartChat }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!user) return null;

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative w-full max-w-sm rounded-3xl bg-[#111b21] border border-[#222e35] shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden text-[#e9edef] z-10 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Decorative Header Banner */}
            <div className="h-24 bg-gradient-to-br from-[#00a884]/20 via-[#1e262c] to-[#111b21] relative border-b border-[#222e35]">
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3 right-3 text-[#8696a0] hover:text-white p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Avatar & Details */}
            <div className="px-6 pb-6 pt-0 relative">
              <div className="flex justify-between items-end -mt-12 mb-4">
                <div className="relative">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                    alt={user.username}
                    className="w-20 h-20 rounded-2xl bg-[#202c33] border-4 border-[#111b21] object-cover shadow-xl"
                  />
                  {(isOnline || user.isAi) && (
                    <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#111b21]" />
                  )}
                </div>

                {/* Status Badge */}
                <div className="mb-2">
                  {user.isAi ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/30">
                      <Sparkles className="w-3 h-3" />
                      AI Assistant
                    </span>
                  ) : isOnline ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Online
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium bg-[#202c33] text-[#8696a0] border border-[#222e35]">
                      Offline
                    </span>
                  )}
                </div>
              </div>

              {/* Username & Description */}
              <div className="space-y-1 mb-5">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-lg font-bold text-white truncate">{user.username}</h3>
                  {user.isAi ? (
                    <ShieldCheck className="w-4 h-4 text-[#00a884]" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#8696a0]" />
                  )}
                </div>
                <p className="text-xs text-[#8696a0]">
                  {user.isAi ? 'Official ProChat AI Assistant powered by Gemini' : 'ProChat AI Community Member'}
                </p>
              </div>

              {/* Info Items */}
              <div className="space-y-2.5 p-3 rounded-2xl bg-[#0b141a] border border-[#222e35] mb-5">
                {user.email && (
                  <div className="flex items-center gap-3 text-xs">
                    <Mail className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] text-[#8696a0] font-medium uppercase tracking-wider">Email</p>
                      <p className="text-white truncate">{user.email}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 text-xs">
                  <Calendar className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] text-[#8696a0] font-medium uppercase tracking-wider">Member Since</p>
                    <p className="text-white">{joinedDate}</p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {onStartChat && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartChat(user);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#00a884] hover:bg-[#008f6f] text-[#111b21] font-bold shadow-lg shadow-[#00a884]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UserProfileModal;
