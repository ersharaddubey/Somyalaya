const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../../middleware/authMiddleware');
router.use(protect, isAdmin);
const Question = require('../../models/shared/discoverModel');
router.get('/unanswered', async (req, res) => {
  try {
    const questions = await Question.find({
      answer: 'PENDING'
    }).sort({
      createdAt: -1
    });
    res.json(questions);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
router.patch('/answer/:id', async (req, res) => {
  try {
    const {
      questionText,
      answer,
      explanation,
      category
    } = req.body;
    const updated = await Question.findByIdAndUpdate(req.params.id, {
      questionText,
      answer,
      explanation,
      category
    }, {
      new: true
    });
    if (!updated) return res.status(404).json({
      message: 'Not found'
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
router.post('/add', async (req, res) => {
  try {
    const {
      questionText,
      answer,
      explanation,
      category
    } = req.body;
    const newQ = new Question({
      questionText,
      answer,
      explanation,
      category
    });
    await newQ.save();
    res.status(201).json(newQ);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({
      message: 'Deleted'
    });
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
router.get('/all', async (req, res) => {
  try {
    const questions = await Question.find().sort({
      createdAt: -1
    });
    res.json(questions);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});
module.exports = router;
