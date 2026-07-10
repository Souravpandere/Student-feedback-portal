const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const mongoose = require('mongoose');

// Mock data for when MongoDB isn't available
let mockFeedbacks = [
  {
    _id: '1',
    name: 'John Doe',
    rollNo: '22CS001',
    department: 'CSE',
    rating: 5,
    feedback: 'Great workshop!',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: '2',
    name: 'Jane Smith',
    rollNo: '22EC002',
    department: 'ECE',
    rating: 4,
    feedback: 'Very informative',
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
];
let nextMockId = 3;

// Check if MongoDB is connected
const isMongoConnected = () => mongoose.connection.readyState === 1;

/**
 * @route   GET /api/feedback
 * @desc    Get all feedback, optionally filtered by search (name) and department
 * @query   search, department
 */
router.get('/', async (req, res) => {
  try {
    const { search, department } = req.query;

    if (isMongoConnected()) {
      const query = {};
      if (search && search.trim() !== '') {
        query.name = { $regex: search.trim(), $options: 'i' };
      }
      if (department && department !== 'All') {
        query.department = department;
      }
      const feedbacks = await Feedback.find(query).sort({ createdAt: -1 });
      return res.status(200).json(feedbacks);
    }

    // Use mock data
    let filtered = [...mockFeedbacks];
    if (search && search.trim() !== '') {
      const searchLower = search.trim().toLowerCase();
      filtered = filtered.filter(f => f.name.toLowerCase().includes(searchLower));
    }
    if (department && department !== 'All') {
      filtered = filtered.filter(f => f.department === department);
    }
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json(filtered);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/feedback/stats/average
 * @desc    Get average rating and total count, optionally filtered by department
 * @query   department
 */
router.get('/stats/average', async (req, res) => {
  try {
    const { department } = req.query;

    if (isMongoConnected()) {
      const match = {};
      if (department && department !== 'All') {
        match.department = department;
      }
      const result = await Feedback.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            avgRating: { $avg: '$rating' },
            count: { $sum: 1 },
          },
        },
      ]);
      const avgRating = result.length ? Number(result[0].avgRating.toFixed(2)) : 0;
      const count = result.length ? result[0].count : 0;
      return res.status(200).json({ avgRating, count });
    }

    // Use mock data
    let filtered = [...mockFeedbacks];
    if (department && department !== 'All') {
      filtered = filtered.filter(f => f.department === department);
    }
    const count = filtered.length;
    const avgRating = count ? Number((filtered.reduce((sum, f) => sum + f.rating, 0) / count).toFixed(2)) : 0;
    res.status(200).json({ avgRating, count });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/feedback/departments
 * @desc    Get list of distinct departments (useful for filter dropdown)
 */
router.get('/meta/departments', async (req, res) => {
  try {
    if (isMongoConnected()) {
      const departments = await Feedback.distinct('department');
      return res.status(200).json(departments);
    }

    // Use mock data
    const departments = [...new Set(mockFeedbacks.map(f => f.department))];
    res.status(200).json(departments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/feedback
 * @desc    Submit new feedback
 */
router.post('/', async (req, res) => {
  try {
    const { name, rollNo, department, rating, feedback } = req.body;

    if (!name || !rollNo || !department || !rating || !feedback) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be a number between 1 and 5' });
    }

    if (isMongoConnected()) {
      const newFeedback = new Feedback({
        name: name.trim(),
        rollNo: rollNo.trim(),
        department: department.trim(),
        rating: numericRating,
        feedback: feedback.trim(),
      });
      const saved = await newFeedback.save();
      return res.status(201).json(saved);
    }

    // Use mock data
    const newMockFeedback = {
      _id: String(nextMockId++),
      name: name.trim(),
      rollNo: rollNo.trim(),
      department: department.trim(),
      rating: numericRating,
      feedback: feedback.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockFeedbacks.unshift(newMockFeedback);
    res.status(201).json(newMockFeedback);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   DELETE /api/feedback/:id
 * @desc    Delete a feedback entry by ID
 */
router.delete('/:id', async (req, res) => {
  try {
    if (isMongoConnected()) {
      const deleted = await Feedback.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Feedback not found' });
      }
      return res.status(200).json({ message: 'Feedback deleted successfully', id: req.params.id });
    }

    // Use mock data
    const initialLength = mockFeedbacks.length;
    mockFeedbacks = mockFeedbacks.filter(f => f._id !== req.params.id);
    if (mockFeedbacks.length === initialLength) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    res.status(200).json({ message: 'Feedback deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
