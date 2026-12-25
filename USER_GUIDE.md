# StudyFlow AI: Beginner's User Guide

Welcome to StudyFlow AI! This guide walks you through setting up a study plan, using the main tools, and understanding what the demo does with your data.

## 1. Open the app

If you are running the project on your computer:

1. Install Node.js (the LTS version is recommended).
2. Open a terminal in the project folder.
3. Run `npm install` once to install the required packages.
4. Run `npm run dev`.
5. Open the local web address shown in the terminal, usually `http://localhost:5173`.

On your first visit, StudyFlow shows a setup form. Enter your name and academic level, choose your next exam date, and set your usual study days and hours. Select **Save & review my syllabus** to continue to your topics. Choose **Explore the demo workspace** to skip setup and look around first.

## 2. Learn the navigation

Use the left sidebar to move between the main areas:

- **Dashboard** — today's sessions, your next exam, progress, and a study recommendation.
- **My Syllabus** — your subjects, topics, difficulty levels, and syllabus analyzer.
- **AI Planner** — choose a scheduling style and generate sessions for pending topics.
- **Study Calendar** — view your week or month and select a date to see its sessions.
- **Focus Mode** — start a study timer for a topic.
- **AI Study Assistant** — ask questions about your saved topics and schedule.
- **Progress & Analytics** — review topic completion and completed study time.
- **Examinations** — add or remove exams and see preparation progress.
- **Settings** — edit your profile, study goal, focus timer, and break length.

On a phone or narrow screen, tap the menu button to open the sidebar.

## 3. Add or analyze syllabus topics

1. Open **My Syllabus**.
2. In **AI syllabus analyzer**, select the subject for the topics.
3. Paste topics into the text box. Put one topic on each line; commas and semicolons also separate topics.
4. Select **Analyze syllabus**.
5. Review the proposed topics and adjust difficulty where needed.
6. Select **Confirm & add topics** to save them.

You can filter the syllabus by subject. Topic status and difficulty can be changed from the topic list.

**About file uploads:** TXT files can be loaded into the text box. PDF, DOCX, and image upload controls are shown, but document and image extraction is not implemented in this demo. For those formats, copy the syllabus text into the box instead.

## 4. Add exams and make a timetable

### Add an exam

1. Open **Examinations**.
2. Select **Add examination**.
3. Choose the subject, enter an exam name and date, then save.

### Generate a study plan

1. Open **AI Planner**.
2. Choose a mode:
   - **Balanced** rotates through subjects.
   - **Exam priority** schedules subjects with earlier exams first.
   - **Weak subjects** favors subjects with more difficult or important pending topics.
3. Choose your study days and hours per day.
4. Select **Generate my timetable**.

The planner adds sessions for pending topics that do not already have a session. It preserves existing sessions. Use the move control beside an upcoming session to reschedule it by a day.

## 5. Handle a missed session

When you miss a session, open the dashboard or calendar and select the session's **more** button. StudyFlow asks what happened:

- **I completed it** marks the topic complete.
- **Move to next available slot** schedules it on a later day and shows a confirmation.
- **Keep it pending for now** leaves the topic unfinished and labels the session as missed.

StudyFlow does not mark a topic complete without your confirmation, and a missed topic is not deleted from your syllabus.

## 6. Study with the focus timer

1. Select **Start studying** on the dashboard, or open **Focus Mode**.
2. Choose a topic from today's queue if you want to switch.
3. Select a timer length (25, 45, 60 minutes, or a custom duration).
4. Press **Start focus**. You can pause or reset the timer.
5. When it ends, confirm whether you completed the topic. If not, start a break or close the prompt; the topic stays pending.

The break length can be changed in **Settings**.

## 7. Ask the study assistant

Open **AI Study Assistant** and type a question, or choose one of the suggested prompts. In this demo, answers are generated using simple local rules and your saved study data. It is not connected to Gemini, and it may not understand every question or explain subject matter reliably.

## 8. Understand progress and saved data

- A topic counts as complete only after you mark it complete.
- Weekly study hours come from sessions marked completed in the previous seven days.
- Your subjects, topics, sessions, exams, and study preferences are saved in this browser's `localStorage`.
- Data is not synced between browsers or devices. Anyone using the same browser profile may be able to see it.
- Use **Settings → Reset demo workspace** to restore the original sample data. This erases your current local demo data after confirmation.

Do not enter sensitive personal or academic information. This demo does not include user accounts, encrypted storage, cloud backup, or server-side access controls.

## Troubleshooting

- **The local page does not open:** Make sure `npm run dev` is still running and use the exact URL printed in the terminal.
- **A newly added topic does not appear on the planner:** Generate the timetable again. Already scheduled topics are not duplicated.
- **A PDF or image did not become topics:** Copy its text and paste it into the syllabus analyzer; automatic extraction is not included yet.
- **Your data is missing on another device:** The demo stores data only in the current browser.
