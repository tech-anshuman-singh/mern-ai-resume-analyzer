# MERN AI Resume Analyzer

An AI-powered resume analysis application that accepts a PDF resume, extracts its text, and sends it to Google Gemini for structured career feedback.

The application includes a React + Vite dashboard, an Express API, optional MongoDB persistence, and an in-memory fallback when MongoDB is unavailable.

## Features

- Drag-and-drop or file-picker PDF upload
- Client-side and server-side PDF validation
- Text extraction from PDFs up to 5 MB
- Gemini AI analysis with structured JSON output
- Overall resume and ATS compatibility scores
- Technical and soft skills detection
- Strengths, weaknesses, missing skills, and improvement suggestions
- Professional summary generation
- MongoDB Atlas persistence with session-only fallback storage
- Health endpoint for backend and dependency status

## Tech Stack

### Frontend

- React 19
- Vite
- Tailwind CSS 4
- Axios
- Lucide React

### Backend

- Node.js
- Express
- Google Gemini API (`@google/genai`)
- MongoDB with Mongoose
- Multer
- pdf-parse
- dotenv

## Project Structure

```text
mern-ai-resume-analyzer/
├── backend/
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Upload and analysis handlers
│   ├── middleware/         # PDF upload validation
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routes
│   ├── services/           # PDF extraction and Gemini integration
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/     # Dashboard and result components
│   │   ├── services/       # Frontend API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- A Google Gemini API key
- MongoDB Atlas or a local MongoDB instance (optional)

## Environment Configuration

Create the backend environment file:

```powershell
Copy-Item backend\.env.example backend\.env
```

Configure `backend/.env`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/resume_analyzer
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_TIMEOUT_MS=60000
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with a connection string in this form:

```text
mongodb+srv://<username>:<password>@<cluster-url>/resume_analyzer
```

MongoDB is optional. If it is not configured or the connection fails, uploaded resumes and analysis results are stored only in the backend process memory for the current session.

Create the frontend environment file:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Configure `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Never commit real API keys or database credentials. Keep `.env` files out of version control.

## Installation

From the project root, install both applications:

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

## Running the Application

Start the backend in a terminal:

```powershell
cd backend
npm run dev
```

The API runs at `http://localhost:5000`.

Start the frontend in a second terminal:

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in a browser.

## Production Build

Build the React application:

```powershell
cd frontend
npm run build
```

The generated static files are written to `frontend/dist`.

Start the backend in production mode:

```powershell
cd backend
npm start
```

For a deployed backend, configure environment variables in the hosting
provider's settings rather than committing a production `.env` file. Set
`MONGODB_URI` to your Atlas connection string and include the database name
(for example, `/resume_analyzer` after the cluster hostname). Also set
`GEMINI_API_KEY` and `CLIENT_URL` to the deployed frontend's origin. Use the
provider-assigned `PORT` when required by the host. Set `VITE_API_URL` to the
deployed backend API URL when building the frontend.

Configured deployment URLs:
- Frontend: `https://ai-resume-analyzer-frontend-psi.vercel.app`
- Backend: `https://ai-resume-analyzer-backend-ivory.vercel.app`
- Health check: `https://ai-resume-analyzer-backend-ivory.vercel.app/api/health`

After deployment, check `GET /api/health` and confirm `databaseConnected` is
`true`; otherwise, the backend is using temporary in-memory storage.

## API

### Health Check

```http
GET /api/health
```

Example response:

```json
{
  "success": true,
  "status": "ok",
  "databaseConnected": true,
  "geminiConfigured": true
}
```

### Upload Resume

```http
POST /api/resume/upload
Content-Type: multipart/form-data
```

Form field:

```text
resume=<PDF file>
```

Requirements:

- PDF file only
- Maximum size: 5 MB
- Text must be readable; scanned-image-only PDFs are not supported

### Analyze Resume

Analyze a previously uploaded resume:

```http
POST /api/analyze
Content-Type: application/json

{
  "resumeId": "uploaded-resume-id"
}
```

The endpoint also accepts pasted resume text:

```json
{
  "resumeText": "Resume text containing at least 30 characters...",
  "fileName": "my-resume.pdf"
}
```

Or it accepts a PDF in a direct multipart upload using the `resume` field.

The analysis response includes:

- `overallScore`
- `atsScore`
- `technicalSkills`
- `softSkills`
- `strengths`
- `weaknesses`
- `missingSkills`
- `improvementSuggestions`
- `professionalSummary`

## Troubleshooting

### Backend reports that the Gemini API key is missing

Set `GEMINI_API_KEY` in `backend/.env`, verify it is valid, and restart the backend.

### Backend is running but MongoDB is disconnected

Verify `MONGODB_URI`, network access, and database credentials. The application will continue with in-memory storage if the database cannot connect.

### PDF text extraction fails

Use a text-based PDF rather than a scanned image. If the PDF contains selectable text and extraction still fails, verify that it is a valid PDF under 5 MB.

### Frontend cannot reach the backend

Check that the backend is running on port `5000` and that `VITE_API_URL` is set to `http://localhost:5000/api`. Restart Vite after changing frontend environment variables.
