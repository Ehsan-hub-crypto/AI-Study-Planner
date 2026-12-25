# StudyFlow AI

A responsive study-planning workspace built with React, TypeScript, and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Current demo behavior

- Dashboard, syllabus, planner, calendar, focus timer, assistant, analytics, examinations, and settings are interactive.
- First-run setup collects a student name, academic level, next exam, study days, and daily hours, then routes the student to syllabus review.
- Demo syllabus, exams, and study sessions are saved to this browser's `localStorage`.
- Weekly study-hour charts use completed sessions in the saved study history.
- Syllabus text can be pasted or loaded from a TXT file, analyzed into topics, reviewed, and confirmed before it is added. PDF, DOCX, and image upload controls are present, but file parsing is not connected in this demo.
- The planner and study assistant use local rules and the saved demo data. Gemini, Supabase authentication, database persistence, and cloud sync are not configured.
- The focus timer only marks a topic complete after the student explicitly confirms completion. Missed sessions can be confirmed, kept pending, or rescheduled.

Local browser storage is not encrypted, synced, or isolated from other people using the same browser profile. Do not enter sensitive information until authentication, server-side authorization, and a privacy review are in place.

## Production integrations

Production AI and persistence require server-side API routes or secure serverless functions. Keep Gemini credentials out of frontend code, and use Supabase Row Level Security and authenticated server-side access for student records. Add tested PDF/DOCX/image extraction before enabling those upload formats.
