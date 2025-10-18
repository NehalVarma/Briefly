# Briefly - AI-Powered Summarization Tool

AI-powered summarization tool for code, research papers, and documentation built with React, FastAPI, and MongoDB.

![React](https://img.shields.io/badge/React-18-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green)
![MongoDB](https://img.shields.io/badge/MongoDB-NoSQL-brightgreen)
![Python](https://img.shields.io/badge/Python-3.8+-yellow)

## 🚀 Features

- **User Authentication**: Secure registration and login with JWT tokens
- **AI-Powered Summarization**: Create summaries using Mistral AI models
- **Multiple Input Methods**: Type/paste content or upload files (PDF, TXT, MD)
- **Summary Types**: Support for text, code, research papers, and documentation
- **Share Summaries**: Share your summaries with other users
- **Regenerate Summaries**: Provide feedback to improve summaries
- **Modern UI**: Clean, responsive interface built with Material-UI

## Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Material-UI** - Component library
- **React Router** - Client-side routing
- **Axios** - HTTP client

### Backend
- **FastAPI** - Modern Python web framework
- **MongoDB** - NoSQL database
- **PyPDF2** - PDF text extraction
- **Mistral AI** - AI summarization
- **JWT** - Authentication tokens

## Prerequisites

- **Node.js** (v16 or higher) and npm
- **Python** 3.8 or higher
- **MongoDB** (local or Atlas)
- **Mistral API Key** (optional - app works without it using fallback)

## Installation

### 1. Clone the Repository

```bash
cd c:\Users\nehal\Desktop\code\Briefly
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory (optional):

```env
REACT_APP_API_URL=http://localhost:8000
```

### 3. Backend Setup

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
.\venv\Scripts\activate  # On Windows
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-super-secret-key-change-this
DATABASE_URL=mongodb://localhost:27017/briefly
MISTRAL_API_KEY=your-mistral-api-key-here
```

**Note**: 
- Replace `SECRET_KEY` with a random string
- If using MongoDB Atlas, replace `DATABASE_URL` with your connection string
- `MISTRAL_API_KEY` is optional - get one at [Mistral AI](https://console.mistral.ai/)

### 4. Database Setup

Make sure MongoDB is running locally or use MongoDB Atlas.

For local MongoDB:
```bash
# Start MongoDB service
# On Windows: mongod
```

## Running the Application

### Start Backend Server

```bash
cd backend
.\venv\Scripts\activate  # Activate virtual environment
uvicorn main:app --reload
```

Backend will run at `http://localhost:8000`

### Start Frontend Development Server

```bash
cd frontend
npm start
```

Frontend will run at `http://localhost:3000`

## Usage

1. **Register**: Create a new account at `/register`
2. **Login**: Sign in with your credentials
3. **Dashboard**: Navigate through the main dashboard
4. **Create Summary**: 
   - Choose summary type (text, code, research, documentation)
   - Either type/paste content or upload a file
   - AI will generate a summary
5. **View Summaries**: See all your created summaries
6. **Share**: Share summaries with other users by email
7. **Regenerate**: Provide feedback to improve existing summaries

## API Endpoints

### Authentication
- `POST /user/create` - Register new user
- `POST /user/verify` - Login user
- `GET /user/me` - Get current user info

### Summaries
- `POST /summary/create` - Create text summary
- `POST /summary/upload` - Upload file and create summary
- `GET /user/{user_id}/summaries` - Get user's summaries
- `GET /summary/{summary_id}` - Get specific summary
- `DELETE /summary/{summary_id}` - Delete summary
- `POST /summary/regenerate/{summary_id}` - Regenerate with feedback
- `POST /summary/share` - Share summary with user
- `GET /user/{user_id}/shared-summaries` - Get shared summaries

## Project Structure

```
Briefly/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.js
│   │   │   │   └── Register.js
│   │   │   ├── Dashboard/
│   │   │   │   └── Dashboard.js
│   │   │   ├── Summary/
│   │   │   │   ├── CreateSummary.js
│   │   │   │   ├── ViewSummaries.js
│   │   │   │   └── SharedSummaries.js
│   │   │   └── PrivateRoute.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── backend/
│   ├── routes/
│   │   ├── auth.py
│   │   └── summary.py
│   ├── main.py
│   ├── models.py
│   ├── database.py
│   ├── config.py
│   ├── auth_utils.py
│   ├── ai_service.py
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

## AI Models

The application uses Mistral AI's models:
- **Mistral Nemo**: For text, research, and documentation summaries
- **Codestral Mamba**: Specialized for code summarization

If no API key is provided, the app falls back to simple extractive summarization.

## Contributing

Feel free to fork this project and make your own improvements!

## License

This is an open-source project. Feel free to use it for learning and development.

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check DATABASE_URL in .env file

### API Key Issues
- App works without Mistral API key (uses fallback)
- Get free API key at [Mistral Console](https://console.mistral.ai/)

### Port Already in Use
- Frontend: Change port in package.json
- Backend: Run with `uvicorn main:app --reload --port 8001`

## Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ using React, FastAPI, and MongoDB
