const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Message = require('../models/Message');

// @desc    Create or get a 1-to-1 conversation
// @route   POST /api/conversations
// @access  Private
const accessConversation = async (req, res) => {
  const { recipientId } = req.body;

  if (!recipientId) {
    return res.status(400).json({ success: false, message: 'recipientId is required' });
  }

  try {
    // Check if recipient exists
    const recipientExists = await User.findById(recipientId);
    if (!recipientExists) {
      return res.status(404).json({ success: false, message: 'Recipient user not found' });
    }

    // Find conversation involving exactly these two participants
    let conversation = await Conversation.findOne({
      isGroup: false,
      $and: [
        { participants: { $elemMatch: { $eq: req.user._id } } },
        { participants: { $elemMatch: { $eq: recipientId } } },
      ],
    })
      .populate('participants', '-password')
      .populate('lastMessage');

    // If conversation doesn't exist, create it
    if (!conversation) {
      const chatData = {
        participants: [req.user._id, recipientId],
        isGroup: false,
      };

      const createdConversation = await Conversation.create(chatData);
      conversation = await Conversation.findById(createdConversation._id).populate(
        'participants',
        '-password'
      );
    } else if (conversation.hiddenFor && conversation.hiddenFor.some(u => u.toString() === req.user._id.toString())) {
      // If user previously removed this conversation from their chat list, unhide it
      conversation = await Conversation.findByIdAndUpdate(
        conversation._id,
        { $pull: { hiddenFor: req.user._id } },
        { new: true }
      )
        .populate('participants', '-password')
        .populate('lastMessage');
    }

    res.status(200).json({ success: true, data: conversation });
  } catch (error) {
    console.error('Access Conversation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all conversations for the logged-in user
// @route   GET /api/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: { $elemMatch: { $eq: req.user._id } },
      hiddenFor: { $ne: req.user._id },
    })
      .populate('participants', '-password')
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'sender',
          select: 'username email avatar',
        },
      })
      .sort({ updatedAt: -1 });

    res.status(200).json({ success: true, data: conversations });
  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle pin status for a conversation (per-user)
// @route   PUT /api/conversations/:id/pin
// @access  Private
const togglePinConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    const isPinned = conversation.pinnedBy?.some(
      (u) => u.toString() === req.user._id.toString()
    );

    const updated = await Conversation.findByIdAndUpdate(
      req.params.id,
      isPinned
        ? { $pull: { pinnedBy: req.user._id } }
        : { $addToSet: { pinnedBy: req.user._id } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      isPinned: !isPinned,
      data: updated,
    });
  } catch (error) {
    console.error('Toggle Pin Conversation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle mute notifications status for a conversation (per-user)
// @route   PUT /api/conversations/:id/mute
// @access  Private
const toggleMuteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    const isMuted = conversation.mutedBy?.some(
      (u) => u.toString() === req.user._id.toString()
    );

    const updated = await Conversation.findByIdAndUpdate(
      req.params.id,
      isMuted
        ? { $pull: { mutedBy: req.user._id } }
        : { $addToSet: { mutedBy: req.user._id } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      isMuted: !isMuted,
      data: updated,
    });
  } catch (error) {
    console.error('Toggle Mute Conversation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear all messages in a conversation for the current user
// @route   PUT /api/conversations/:id/clear
// @access  Private
const clearConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized for this conversation' });
    }

    // Mark all existing messages as deleted for this user
    await Message.updateMany(
      { conversation: req.params.id },
      { $addToSet: { deletedFor: req.user._id } }
    );

    // Also clear unread marker if present
    await Conversation.findByIdAndUpdate(req.params.id, {
      $pull: { unreadFor: req.user._id },
    });

    res.status(200).json({ success: true, message: 'Chat cleared successfully' });
  } catch (error) {
    console.error('Clear Conversation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove conversation from current user's chat list (hide it)
// @route   DELETE /api/conversations/:id
// @access  Private
const removeConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized for this conversation' });
    }

    // Hide conversation for current user and clean up unread/pinned status
    await Conversation.findByIdAndUpdate(req.params.id, {
      $addToSet: { hiddenFor: req.user._id },
      $pull: { unreadFor: req.user._id, pinnedBy: req.user._id },
    });

    res.status(200).json({
      success: true,
      message: 'Conversation removed from your chat list',
    });
  } catch (error) {
    console.error('Remove Conversation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  accessConversation,
  getConversations,
  togglePinConversation,
  toggleMuteConversation,
  clearConversation,
  removeConversation,
};
