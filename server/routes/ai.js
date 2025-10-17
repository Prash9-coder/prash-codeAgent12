const express = require('express');
const { protect } = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// Groq API for fast code completion
router.post('/complete', protect, async (req, res) => {
    try {
        const { code, language } = req.body;

        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: 'llama2-70b-4096',
            messages: [
                {
                    role: 'system',
                    content: `You are a helpful coding assistant. Complete the ${language} code. Only return the code completion, no explanations.`
                },
                {
                    role: 'user',
                    content: `Complete this ${language} code:\n\n${code}`
                }
            ],
            temperature: 0.3,
            max_tokens: 100
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        const completion = response.data.choices[0].message.content;
        res.json({
            status: 'success',
            data: { completion }
        });
    } catch (error) {
        console.error('Groq API error:', error.response?.data || error.message);
        res.status(500).json({
            status: 'fail',
            message: 'Failed to get code completion'
        });
    }
});

// Gemini API for debugging and explanations
router.post('/debug', protect, async (req, res) => {
    try {
        const { code, error, language } = req.body;

        const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
            contents: [{
                parts: [{
                    text: `Debug this ${language} code and explain the fixes:\n\nCode:\n${code}\n\nError:\n${error}\n\nPlease provide:\n1. The fixed code\n2. Explanation of the issues\n3. How to prevent similar errors`
                }]
            }],
            generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 1000
            }
        });

        const debugInfo = response.data.candidates[0].content.parts[0].text;
        res.json({
            status: 'success',
            data: { debugInfo }
        });
    } catch (error) {
        console.error('Gemini API error:', error.response?.data || error.message);
        res.status(500).json({
            status: 'fail',
            message: 'Failed to get debug information'
        });
    }
});

// Code explanation
router.post('/explain', protect, async (req, res) => {
    try {
        const { code, language } = req.body;

        const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
            contents: [{
                parts: [{
                    text: `Explain this ${language} code in simple terms:\n\n${code}\n\nProvide:\n1. What the code does\n2. Key concepts used\n3. Potential improvements`
                }]
            }]
        });

        const explanation = response.data.candidates[0].content.parts[0].text;
        res.json({
            status: 'success',
            data: { explanation }
        });
    } catch (error) {
        console.error('Gemini API error:', error.response?.data || error.message);
        res.status(500).json({
            status: 'fail',
            message: 'Failed to get code explanation'
        });
    }
});

module.exports = router;