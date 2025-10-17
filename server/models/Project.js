const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    name: String,
    content: String,
    language: String
});

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: String,
    files: [fileSchema],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    collaborators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    isPublic: {
        type: Boolean,
        default: false
    },
    template: {
        type: String,
        default: 'blank'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);