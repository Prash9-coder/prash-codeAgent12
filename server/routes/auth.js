const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback-secret-for-development', {
        expiresIn: process.env.JWT_EXPIRES_IN || '30d'
    });
};

// Register user
router.post('/register', async (req, res) => {
    try {
        console.log('Register request:', req.body);

        const { email, password, username } = req.body;

        // Basic validation
        if (!email || !password || !username) {
            return res.status(400).json({
                status: 'fail',
                message: 'Email, password, and username are required'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                status: 'fail',
                message: 'User with this email or username already exists'
            });
        }

        // Create new user
        const newUser = await User.create({
            email,
            password,
            username
        });

        const token = signToken(newUser._id);

        res.status(201).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: newUser._id,
                    email: newUser.email,
                    username: newUser.username
                }
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        console.log('Login request:', req.body);

        const { email, password } = req.body;

        // Check if email and password exist
        if (!email || !password) {
            return res.status(400).json({
                status: 'fail',
                message: 'Please provide email and password'
            });
        }

        // Find user and include password
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await user.correctPassword(password, user.password))) {
            return res.status(401).json({
                status: 'fail',
                message: 'Incorrect email or password'
            });
        }

        const token = signToken(user._id);

        res.status(200).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    username: user.username
                }
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        // This would be protected by auth middleware in real implementation
        // For now, just return success
        res.status(200).json({
            status: 'success',
            data: {
                user: null // Will be set by auth middleware
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'fail',
            message: error.message
        });
    }
});

module.exports = router;