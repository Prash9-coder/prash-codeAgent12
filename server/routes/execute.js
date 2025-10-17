const express = require('express');
const { protect } = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// Language IDs for Judge0 API
const languageMap = {
    'javascript': 63,
    'python': 71,
    'java': 62,
    'cpp': 54,
    'c': 50,
    'php': 68,
    'ruby': 72,
    'go': 60,
    'rust': 73,
    'typescript': 74,
    'html': 83, // HTML is not directly executable, but we can handle it
    'css': 83   // Same for CSS
};

// Execute code using Judge0 API
router.post('/', protect, async (req, res) => {
    try {
        const { code, language, stdin = '' } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                status: 'fail',
                message: 'Code and language are required'
            });
        }

        const languageId = languageMap[language.toLowerCase()];

        if (!languageId) {
            return res.status(400).json({
                status: 'fail',
                message: `Unsupported language: ${language}`
            });
        }

        // For web languages (HTML/CSS/JS), handle differently
        if (language === 'html' || language === 'css') {
            return res.json({
                status: 'success',
                data: {
                    output: 'Web files are rendered in the preview pane',
                    language: language
                }
            });
        }

        // Submit code to Judge0
        const submissionResponse = await axios.post(
            'https://judge0-ce.p.rapidapi.com/submissions',
            {
                source_code: code,
                language_id: languageId,
                stdin: stdin,
                redirect_stderr_to_stdout: true
            },
            {
                headers: {
                    'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
                    'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
                    'Content-Type': 'application/json'
                }
            }
        );

        const submissionId = submissionResponse.data.token;

        // Poll for result
        let result;
        let attempts = 0;
        const maxAttempts = 10;

        while (attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 1000));

            result = await axios.get(
                `https://judge0-ce.p.rapidapi.com/submissions/${submissionId}`,
                {
                    headers: {
                        'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
                        'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
                    }
                }
            );

            if (result.data.status.id > 2) { // Status 3 means finished
                break;
            }

            attempts++;
        }

        const output = result.data.stdout || result.data.stderr || result.data.compile_output || 'No output';
        const status = result.data.status;

        res.json({
            status: 'success',
            data: {
                output: output,
                status: status.description,
                time: result.data.time,
                memory: result.data.memory,
                language: language
            }
        });
    } catch (error) {
        console.error('Code execution error:', error.response?.data || error.message);

        // Fallback for when Judge0 is not available
        if (error.response?.status === 429) {
            return res.status(429).json({
                status: 'fail',
                message: 'Rate limit exceeded. Please try again later.'
            });
        }

        // Simple simulation for development
        if (process.env.NODE_ENV === 'development') {
            const simulatedOutput = simulateExecution(req.body.code, req.body.language);
            return res.json({
                status: 'success',
                data: {
                    output: simulatedOutput,
                    status: 'Executed (Simulated)',
                    time: '0.001',
                    memory: '1024',
                    language: req.body.language
                }
            });
        }

        res.status(500).json({
            status: 'fail',
            message: 'Code execution failed'
        });
    }
});

// Simple execution simulation for development
const simulateExecution = (code, language) => {
    if (language === 'python') {
        if (code.includes('print(')) {
            return 'Hello from Python!\nExecution completed successfully.';
        }
        return 'Python code executed (simulated)';
    }

    if (language === 'javascript') {
        if (code.includes('console.log')) {
            return 'Hello from JavaScript!\nExecution completed successfully.';
        }
        return 'JavaScript code executed (simulated)';
    }

    return `${language} code executed successfully (simulated)`;
};

module.exports = router;