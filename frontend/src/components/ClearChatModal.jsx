import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, AlertTriangle, X } from 'lucide-react';

const ClearChatModal = ({ isOpen, onClose, onConfirm, chat, participantName, isClearing }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isClearing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isClearing]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={!isClearing ? onClose : undefined}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative w-full max-w-sm rounded-2xl bg-[#111b21] border border-[#222e35] shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-5 text-[#e9edef] z-10 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              disabled={isClearing}
              className="absolute top-4 right-4 text-[#8696a0] hover:text-white p-1 rounded-lg hover:bg-[#202c33] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Warning Icon Badge */}
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-4 mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            {/* Title & Body */}
            <div className="text-center space-y-2">
              <h3 className="text-base font-semibold text-white">Clear this chat?</h3>
              <p className="text-xs text-[#8696a0] leading-relaxed">
                Are you sure you want to clear all messages with{' '}
                <span className="font-semibold text-white">{participantName || 'this user'}</span>?
                Messages will be removed from your chat history. The conversation profile will remain.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isClearing}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#202c33] hover:bg-[#2a3942] text-[#e9edef] border border-[#222e35] transition-all cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isClearing}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-950/40 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isClearing ? (
                  <span>Clearing...</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Chat</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ClearChatModal;
