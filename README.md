🎤 Voice-Enabled Task Tracker

A full-stack task management system inspired by Linear — with a unique voice input workflow powered by Gemini 2.5 Flash for natural language parsing and intelligent field extraction.

Users can:

Create tasks manually or using voice

View tasks in Kanban or List format

Update, drag-drop, filter, and delete tasks

Review parsed fields before saving tasks created from voice commands

Receive real-time toast notifications

Use a confirmation modal instead of browser alerts for deletes

✅ 1. Project Setup
1.1 Prerequisites
Requirement	Version
Node.js	v18+ recommended
Package Manager	npm or yarn
Database	PostgreSQL (Cloud or Local)
AI Provider	Google Gemini API (Gemini 2.5 Flash)
1.2 Required Keys / Environment Variables

Create a .env file in /backend:

DATABASE_URL= your db url
PORT=4000
NODE_ENV=development
LOG_LEVEL=debug
GEMINI_API_KEY=your api
GEMINI_MODEL=your model
APP_TIMEZONE=your timezone
FRONTEND_API_BASE_URL = your frontend endpoint for cors

1.3 Installation
Backend Install
cd backend
npm install

Frontend Install
cd frontend
npm install

1.4 Running Local Development
Start backend:
cd backend
npm run dev

Start frontend:
cd frontend
npm run dev


Frontend will run at: http://localhost:5173/

Backend runs at: http://localhost:4000/

1.5 Seed Data (Optional)

If database schema is empty, run:

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'todo',
  priority VARCHAR(50) DEFAULT 'medium',
  due_date TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

🏗️ 2. Tech Stack
Layer	Technology
Frontend	React + Vite
Backend	Node.js + Express
Database	PostgreSQL
ORM / Query	pg (native PostgreSQL driver)
AI Parsing	Gemini 2.5 Flash API
Speech-to-Text	Browser Web Speech API
UI Helpers	Toast system, modals, drag-drop
Debugging	Custom logging middleware (request logs, error logs)
📡 3. API Documentation
Base URL
http://localhost:4000/api

🔹 Create Task

POST /tasks

Request Body
{
  "title": "Fix login system",
  "description": "OAuth issue",
  "priority": "high",
  "status": "todo",
  "dueDate": "2025-01-01T18:00:00Z"
}

Response (200)
{
  "id": 1,
  "message": "Task created"
}

🔹 Get All Tasks

GET /tasks?status=&priority=&search=

Response
[
  {
    "id": 1,
    "title": "Fix login system",
    "priority": "high",
    "status": "todo"
  }
]

🔹 Update Task

PUT /tasks/:id

Request

Same body format as create.

Success
{
  "message": "Task updated"
}

🔹 Update Status Only

PATCH /tasks/:id/status

{ "status": "done" }

🔹 Delete Task

DELETE /tasks/:id

{ "message": "Task deleted" }

🎤 Voice Parsing

POST /voice/parse

Request
{
  "transcript": "Create a high priority task to send invoice by Friday morning"
}

Example Parsed Output
{
  "title": "Send invoice",
  "priority": "high",
  "dueDateISO": "2025-02-09T18:00:00Z",
  "status": "todo"
}

🎯 4. Decisions & Assumptions
Key Decisions

Used Gemini 2.5 Flash instead of custom NLP for reliable natural language extraction.

Used PostgreSQL for structured relational task storage.

Used Web Speech API for local speech-to-text (no paid API needed).

Used custom drag-drop (no dependency) to keep UX simple.

Added toast notification + confirmation modal to avoid browser dialogs.

Assumptions

Multi-user authentication is not required for this assignment.

Voice parsing does not have to be 100% perfect — user can review/edit.

Time zone assumed to be system locale.

🤖 5. AI Tools Usage
AI Tool Used	Purpose
ChatGPT	Architecture planning, troubleshooting, formatting logic
Gemini 2.5 Flash	Core language parsing of voice-transcribed input
Copilot (Optional)	Repetition reduction & autocompletion
What AI Helped With

Designing parsing rules: relative dates (tomorrow, next Friday) & priority detection.

Code structure consistency: service layer, controllers, routes separation.

Debugging Express & PostgreSQL pooling issues.

UI refinements (Kanban + modals + toast interactions).

Notable Prompts

“Extract structured task fields from natural language”

“Convert transcript into task schema JSON”

“Improve UX consistency with modals and toast notifications”

Learnings

AI is excellent for boilerplate and thinking frameworks, but details still needed manual adjustment.

Token prompting (keeping messages short and precise) produced better structured outputs.

Testing edge cases (like: “by next week”, “tomorrow evening”) improved parsing reliability.

📌 Summary

This project demonstrates:

Full CRUD task management

Real-time UX with drag-drop & toast messages

AI-powered intelligent voice input

Modular backend architecture (Routes + Controllers + Services + Logging)

Clean React UI with confirmation flows

🚀 Future Enhancements

User authentication

Sync across devices

Custom voice models

Multi-language voice parsing