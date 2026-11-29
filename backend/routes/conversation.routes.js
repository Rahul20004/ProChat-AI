const express = require('express');
const {
  accessConversation,
  getConversations,
  togglePinConversation,
  toggleMuteConversation,
  clearConversation,
  removeConversation,
} = require('../controllers/conversation.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.route('/')
  .post(protect, accessConversation)
  .get(protect, getConversations);

router.put('/:id/pin', protect, togglePinConversation);
router.put('/:id/mute', protect, toggleMuteConversation);
router.put('/:id/clear', protect, clearConversation);
router.delete('/:id', protect, removeConversation);

module.exports = router;
