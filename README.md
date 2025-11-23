AI-Powered Job Recommendation System

This project is an AI-driven job recommendation platform designed to match users with suitable job roles based on their skills, career interests, education, and experience. The system uses advanced machine learning and prompt-engineering techniques to generate personalized job suggestions.

🚀 Features

AI-based job recommendations using OpenAI API

User profile management (skills, interests, qualification, etc.)

Job detail view with AI-generated insights

Modern UI built with OneSpace + React

Secure API handling

🛠️ Tech Stack

Frontend: React, TypeScript, OneSpace

Backend: Node.js (OneSpace server functions)

Database: Supabase

AI Engine: OpenAI GPT models

Version Control: Git & GitHub

📂 Project Structure
src/
 ├── lib/
 │    ├── profile-service.ts
 │    └── job-service.ts
 ├── pages/
 │    ├── SignupPage.tsx
 │    ├── ProfilePage.tsx
 │    └── JobDetailPage.tsx
 ├── components/
 │    └── UI components

⚙️ Setup Instructions
1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git

2. Install dependencies
npm install

3. Add environment variables

Create a .env file:

OPENAI_API_KEY=your_key_here
SUPABASE_URL=your_project_url
SUPABASE_ANON_KEY=your_anon_key

4. Start the development server
npm run dev

🧠 How Recommendations Work

User enters their profile details

Data is validated and sent to the backend

The OpenAI model processes the profile

AI generates job roles that match the user

Recommendations are displayed in the UI
