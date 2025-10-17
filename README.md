# Replit Clone - Free Online IDE

A complete, free-to-build clone of Replit featuring real-time collaboration, AI assistance, and instant deployment.

## 🚀 Features

- **Instant Coding**: Support for 50+ languages via Monaco Editor
- **Real-Time Collaboration**: Live editing with Socket.io
- **AI Tools**: Code completion (Groq API) and debugging (Gemini API)
- **Hosting & Deployment**: Instant Vercel deployment
- **Version Control**: Git integration
- **Templates & Packages**: Pre-built starters and package management
- **Mobile Responsive**: Works on all devices

## 🛠 Tech Stack

### Frontend
- React.js with Vite
- Monaco Editor (VS Code-like editor)
- Tailwind CSS for styling
- Socket.io-client for real-time features

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- Socket.io for real-time collaboration
- JWT for authentication

### APIs & Services
- **Groq API**: Fast LLM inference for code completion
- **Google Gemini API**: Advanced code generation and debugging
- **Judge0 API**: Code execution in 50+ languages
- **MongoDB Atlas**: Free cloud database

## 📋 Prerequisites

Before running this project, you need:

1. **MongoDB Atlas Account**: [Create free cluster](https://www.mongodb.com/atlas)
2. **Groq API Key**: [Get from Groq](https://groq.com)
3. **Google Gemini API Key**: [Get from AI Studio](https://aistudio.google.com)
4. **Judge0 API Key**: [Get from RapidAPI](https://rapidapi.com/judge0-official/api/judge0-ce)

## 🏃‍♂️ Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/replit-clone.git
cd replit-clone