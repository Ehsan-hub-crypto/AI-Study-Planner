# StudyFlow AI

StudyFlow AI is a study-planning web app that helps students organize topics, prepare for exams, follow a timetable, and track study progress.

New to the app? Start with the **[Beginner's User Guide](USER_GUIDE.md)**.

## Run StudyFlow on your computer

1. Install [Node.js](https://nodejs.org/) (the LTS version is recommended).
2. Download or clone this repository.
3. Open a terminal in the project folder and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed in the terminal (usually `http://localhost:5173`).

To create a production build, run `npm run build`.

## What you can do

- Add syllabus topics and review the extracted topics before saving them.
- Add exams and create a study timetable based on your selected days and daily study hours.
- Mark sessions complete, or reschedule a missed session without removing its topic.
- Use the focus timer, ask the study assistant questions, and review your progress.

## Demo limitations

This repository currently runs as a local demo. Your data is stored in your browser's `localStorage`; it is not encrypted, synced, or protected by user accounts. The planner and assistant use local rules, not Gemini. Supabase authentication/database integration and actual PDF, DOCX, or image syllabus extraction are not configured. Text can be pasted or loaded from a TXT file.

Do not use this demo to store sensitive information. A production deployment needs secure authentication, server-side authorization, and a privacy review.
