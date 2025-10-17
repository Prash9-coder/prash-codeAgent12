const express = require('express');
const { protect } = require('../middleware/auth');
const Project = require('../models/Project');
const archiver = require('archiver');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Deploy to Vercel
router.post('/:projectId/deploy', protect, async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found'
            });
        }

        // Create deployment package
        const deploymentData = createDeploymentPackage(project);

        // For MVP, we'll simulate deployment
        // In production, you'd use Vercel API:
        // const response = await axios.post('https://api.vercel.com/v13/deployments', deploymentData, {
        //   headers: {
        //     'Authorization': `Bearer ${process.env.VERCEL_TOKEN}`,
        //     'Content-Type': 'application/json'
        //   }
        // });

        // Simulate deployment process
        const deploymentUrl = `https://${project.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.vercel.app`;

        // Update project with deployment info
        project.deployment = {
            url: deploymentUrl,
            status: 'deployed',
            lastDeployed: new Date()
        };
        await project.save();

        res.json({
            status: 'success',
            data: {
                deployment: project.deployment
            }
        });
    } catch (error) {
        console.error('Deployment error:', error);
        res.status(500).json({
            status: 'fail',
            message: 'Deployment failed'
        });
    }
});

// Create deployment package (simplified)
const createDeploymentPackage = (project) => {
    const files = {};

    project.files.forEach(file => {
        files[file.name] = file.content;
    });

    // Add package.json for Node.js projects
    if (project.files.some(f => f.name === 'package.json')) {
        files['vercel.json'] = JSON.stringify({
            version: 2,
            builds: [{ src: 'package.json', use: '@vercel/node' }],
            routes: [{ handle: 'filesystem' }, { src: '/(.*)', dest: '/index.html' }]
        });
    }

    return files;
};

// Get deployment status
router.get('/:projectId/deployment', protect, async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found'
            });
        }

        res.json({
            status: 'success',
            data: {
                deployment: project.deployment || { status: 'not-deployed' }
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'fail',
            message: 'Failed to get deployment status'
        });
    }
});

module.exports = router;