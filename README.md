# COA Study Portal

This is a beginner-friendly full-stack study portal for your Web Technologies project.

## What is included

- A styled home page inspired by the COA screenshot
- Gmail-address login page
- Syllabus section
- Material upload section
- Material download section
- Quiz with at least 10 questions per attempt
- Different questions on reattempt whenever unseen questions are still available

## Project folder

Open this folder in VS Code:

`C:\Users\pulag\Documents\Codex\coa-study-portal`

## Important note about Gmail login

This starter currently supports **Gmail-address login**, which means the user enters a Gmail address and the system accepts only addresses ending in `@gmail.com`.

Why this version first:

- It is much easier for a beginner to understand
- It works locally without Google Cloud setup
- It is enough for most college project demos

If your faculty specifically wants **real Google OAuth / Sign in with Google**, that can be added in the next step using Google Cloud credentials.

## How to run in VS Code

### Option 1: if Node.js is installed on your laptop

1. Open VS Code
2. Click `File > Open Folder`
3. Open `C:\Users\pulag\Documents\Codex\coa-study-portal`
4. Open the VS Code terminal
5. Run:

```powershell
node server.js
```

6. Open this in your browser:

`http://localhost:3000`

### Option 2: if Node.js is not installed globally

Use this exact command in PowerShell:

```powershell
C:\Users\pulag\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe server.js
```

Run it from inside:

`C:\Users\pulag\Documents\Codex\coa-study-portal`

Then open:

`http://localhost:3000`

## Where to upload your materials

You have two ways:

### Method 1: upload from the website

1. Login using your Gmail address
2. Scroll to the `Upload your notes, PDFs, PPTs, or question banks` section
3. Enter title
4. Enter category
5. Choose the file
6. Click `Upload Material`

After upload:

- The file is stored in `uploads/`
- The file details are stored in `data/materials.json`
- Users can download it from the `Study Materials` section

### Method 2: add files manually

Put your files inside:

`C:\Users\pulag\Documents\Codex\coa-study-portal\uploads`

Then add an entry in:

`C:\Users\pulag\Documents\Codex\coa-study-portal\data\materials.json`

Method 1 is easier, so use that.

## Where to edit syllabus

Open:

`C:\Users\pulag\Documents\Codex\coa-study-portal\data\syllabus.json`

Replace the sample units and topics with your real syllabus.

## Where quiz questions are stored

Open:

`C:\Users\pulag\Documents\Codex\coa-study-portal\data\quiz-bank.json`

You can:

- edit the current questions
- add more questions
- change answer options

The app already contains 20 questions.
Each quiz attempt loads 10 questions.

## How the different-questions feature works

- The system remembers which questions each Gmail user has already seen
- On the next attempt, it tries to avoid those questions
- If all questions have already been used, it starts reusing from the full bank

User quiz history is stored in:

`C:\Users\pulag\Documents\Codex\coa-study-portal\data\quiz-attempts.json`

## Files you will mostly use

- `server.js` for backend
- `public/index.html` for page structure
- `public/style.css` for styles
- `public/app.js` for frontend logic
- `data/syllabus.json` for syllabus
- `data/quiz-bank.json` for quiz questions
- `uploads/` for files

## Next best upgrade

The best next improvement would be:

1. real Google OAuth login
2. admin-only upload permissions
3. separate pages for units like your screenshot
4. database like MySQL or MongoDB

If you want, I can do the next step for you and convert this starter into:

- a multi-page COA website like the screenshot, or
- a real Google Sign-In version
