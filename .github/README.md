# Briefly

AI-powered summarization tool for code, research papers, and documentation.

## Quick Start

### Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # Edit with your settings
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm start
```

Visit http://localhost:3000

## Features
✨ AI-powered summarization using Mistral AI  
🔐 Secure authentication with JWT  
📄 Support for PDF, TXT, and MD files  
🤝 Share summaries with other users  
🔄 Regenerate summaries with feedback  
💻 Modern React + Material-UI interface  

See README.md for full documentation.
