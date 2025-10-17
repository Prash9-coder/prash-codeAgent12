const templates = {
    'blank': {
        name: 'Blank Project',
        description: 'Start from scratch',
        files: [
            {
                name: 'README.md',
                content: '# New Project\n\nStart coding here!',
                language: 'markdown'
            }
        ]
    },
    'html-css-js': {
        name: 'HTML/CSS/JS Starter',
        description: 'Basic web development template',
        files: [
            {
                name: 'index.html',
                content: `<!DOCTYPE html>
<html>
<head>
    <title>My Project</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h1>Hello World!</h1>
    <script src="script.js"></script>
</body>
</html>`,
                language: 'html'
            },
            {
                name: 'style.css',
                content: `body {
    font-family: Arial, sans-serif;
    margin: 40px;
    background-color: #f0f0f0;
}

h1 {
    color: #333;
}`,
                language: 'css'
            },
            {
                name: 'script.js',
                content: `console.log('Hello from JavaScript!');

document.addEventListener('DOMContentLoaded', function() {
    // Your JavaScript code here
    const h1 = document.querySelector('h1');
    h1.addEventListener('click', function() {
        this.style.color = this.style.color === 'red' ? '#333' : 'red';
    });
});`,
                language: 'javascript'
            }
        ]
    },
    'react': {
        name: 'React App',
        description: 'React application with Vite',
        files: [
            {
                name: 'package.json',
                content: `{
  "name": "react-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.15",
    "@types/react-dom": "^18.2.7",
    "@vitejs/plugin-react": "^4.0.3",
    "vite": "^4.4.5"
  }
}`,
                language: 'json'
            },
            {
                name: 'index.html',
                content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
                language: 'html'
            },
            {
                name: 'src/main.jsx',
                content: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`,
                language: 'javascript'
            },
            {
                name: 'src/App.jsx',
                content: `import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="App">
      <h1>React App</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
      </div>
    </div>
  )
}

export default App`,
                language: 'javascript'
            },
            {
                name: 'src/App.css',
                content: `#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.card {
  padding: 2em;
}

button {
  border-radius: 8px;
  border: 1px solid transparent;
  padding: 0.6em 1.2em;
  font-size: 1em;
  font-weight: 500;
  font-family: inherit;
  background-color: #1a1a1a;
  color: white;
  cursor: pointer;
  transition: border-color 0.25s;
}

button:hover {
  border-color: #646cff;
}`,
                language: 'css'
            }
        ]
    },
    'python': {
        name: 'Python Script',
        description: 'Simple Python application',
        files: [
            {
                name: 'main.py',
                content: `def main():
    print("Hello from Python!")
    name = input("What's your name? ")
    print(f"Hello, {name}!")

if __name__ == "__main__":
    main()`,
                language: 'python'
            },
            {
                name: 'requirements.txt',
                content: `# Add your Python dependencies here
# flask==2.3.3
# requests==2.31.0`,
                language: 'plaintext'
            }
        ]
    },
    'nodejs': {
        name: 'Node.js API',
        description: 'Express.js server template',
        files: [
            {
                name: 'package.json',
                content: `{
  "name": "node-api",
  "version": "1.0.0",
  "description": "A simple Node.js API",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}`,
                language: 'json'
            },
            {
                name: 'server.js',
                content: `const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Hello from Node.js API!' });
});

app.get('/api/users', (req, res) => {
  res.json([
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Smith' }
  ]);
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`,
                language: 'javascript'
            }
        ]
    }
};

module.exports = templates;