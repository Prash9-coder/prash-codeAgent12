const express = require('express');
const { protect } = require('../middleware/auth');
const Project = require('../models/Project');
const templates = require('../data/templates');

const router = express.Router();

// Get all projects for user
router.get('/', protect, async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [
                { owner: req.user._id },
                { collaborators: req.user._id }
            ]
        }).populate('owner', 'username email').sort({ updatedAt: -1 });

        res.json({
            status: 'success',
            data: {
                projects
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'fail',
            message: 'Failed to fetch projects'
        });
    }
});

// Get single project
router.get('/:id', protect, async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            $or: [
                { owner: req.user._id },
                { collaborators: req.user._id },
                { isPublic: true }
            ]
        }).populate('owner', 'username email').populate('collaborators', 'username email');

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found'
            });
        }

        res.json({
            status: 'success',
            data: {
                project
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'fail',
            message: 'Failed to fetch project'
        });
    }
});

// Create new project
router.post('/', protect, async (req, res) => {
    try {
        const { name, description, template = 'blank' } = req.body;

        const templateData = templates[template];
        if (!templateData) {
            return res.status(400).json({
                status: 'fail',
                message: 'Invalid template'
            });
        }

        const project = await Project.create({
            name,
            description,
            owner: req.user._id,
            files: templateData.files,
            template
        });

        await project.populate('owner', 'username email');

        res.status(201).json({
            status: 'success',
            data: {
                project
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

// Update project
router.patch('/:id', protect, async (req, res) => {
    try {
        const project = await Project.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user._id
            },
            req.body,
            { new: true, runValidators: true }
        ).populate('owner', 'username email');

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found or access denied'
            });
        }

        res.json({
            status: 'success',
            data: {
                project
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

// Delete project
router.delete('/:id', protect, async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found or access denied'
            });
        }

        res.json({
            status: 'success',
            message: 'Project deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            status: 'fail',
            message: 'Failed to delete project'
        });
    }
});

// File operations
router.post('/:id/files', protect, async (req, res) => {
    try {
        const { name, content, language } = req.body;

        const project = await Project.findOne({
            _id: req.params.id,
            $or: [
                { owner: req.user._id },
                { collaborators: req.user._id }
            ]
        });

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found'
            });
        }

        const newFile = {
            name,
            content: content || '',
            language: language || 'plaintext'
        };

        project.files.push(newFile);
        await project.save();

        const addedFile = project.files[project.files.length - 1];

        res.status(201).json({
            status: 'success',
            data: {
                file: addedFile
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

router.patch('/:id/files/:fileId', protect, async (req, res) => {
    try {
        const { content } = req.body;

        const project = await Project.findOne({
            _id: req.params.id,
            $or: [
                { owner: req.user._id },
                { collaborators: req.user._id }
            ]
        });

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found'
            });
        }

        const file = project.files.id(req.params.fileId);
        if (!file) {
            return res.status(404).json({
                status: 'fail',
                message: 'File not found'
            });
        }

        file.content = content;
        file.updatedAt = new Date();
        await project.save();

        res.json({
            status: 'success',
            data: {
                file
            }
        });
    } catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

router.delete('/:id/files/:fileId', protect, async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            $or: [
                { owner: req.user._id },
                { collaborators: req.user._id }
            ]
        });

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found'
            });
        }

        project.files.id(req.params.fileId).remove();
        await project.save();

        res.json({
            status: 'success',
            message: 'File deleted successfully'
        });
    } catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

// Add collaborator
router.post('/:id/collaborators', protect, async (req, res) => {
    try {
        const { email } = req.body;

        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                status: 'fail',
                message: 'Project not found or access denied'
            });
        }

        // In real implementation, you'd look up user by email
        // For MVP, we'll simulate adding a collaborator
        project.collaborators.push(req.body.userId); // This would be the actual user ID
        await project.save();

        res.json({
            status: 'success',
            message: 'Collaborator added successfully'
        });
    } catch (error) {
        res.status(400).json({
            status: 'fail',
            message: error.message
        });
    }
});

module.exports = router;