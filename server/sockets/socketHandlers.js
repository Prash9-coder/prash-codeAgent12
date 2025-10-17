const Project = require('../models/Project');

const setupSocketHandlers = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // Join project room for real-time collaboration
        socket.on('join-project', async (projectId) => {
            socket.join(projectId);
            console.log(`User ${socket.id} joined project ${projectId}`);

            // Send current project state to new user
            try {
                const project = await Project.findById(projectId);
                socket.emit('project-state', project);
            } catch (error) {
                console.error('Error sending project state:', error);
            }
        });

        // Handle code changes
        socket.on('code-change', async (data) => {
            const { projectId, fileId, content } = data;

            // Broadcast to other users in the same project
            socket.to(projectId).emit('code-change', {
                fileId,
                content,
                userId: socket.id
            });

            // Update in database (debounced in real implementation)
            try {
                await Project.findOneAndUpdate(
                    { _id: projectId, 'files._id': fileId },
                    { $set: { 'files.$.content': content } }
                );
            } catch (error) {
                console.error('Error updating file content:', error);
            }
        });

        // Handle cursor position
        socket.on('cursor-move', (data) => {
            socket.to(data.projectId).emit('user-cursor-move', {
                userId: socket.id,
                position: data.position,
                fileId: data.fileId
            });
        });

        // Handle user joining editing session
        socket.on('user-joined', (data) => {
            socket.to(data.projectId).emit('user-joined', {
                userId: socket.id,
                username: data.username
            });
        });

        // Handle disconnection
        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};

module.exports = { setupSocketHandlers };