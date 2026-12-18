# Campus Voice

Campus Voice is a school feedback and suggestion management system built for a campus environment. It allows students and staff to submit concerns, suggestions, or issues, track their status using a unique code, and let assigned staff members respond and resolve them.

The app is designed for a simple and practical workflow:
- Students can submit feedback anonymously or as themselves.
- Staff members log in by role.
- Admins manage users and review general submissions.
- Guidance staff handle safety and well-being related issues.
- Reports and dashboard summaries include resolution rate and average resolution time.

## Features

- Public feedback and suggestion form
- Anonymous or named submissions
- Automatic tracking code for every submission
- Status tracking page using the generated code
- Role-based login for admin, guidance, student, and teacher accounts
- Admin dashboard with filtering and search
- Guidance dashboard for relevant categories
- Response and resolution workflow for staff
- User management with active/inactive toggling
- Audit log for actions taken on feedback items
- Summary reports by category/status, resolution rate, and average days to resolve

## Tech Stack

- Node.js
- Express.js
- EJS templates
- SQLite database via better-sqlite3
- bcrypt for password hashing
- express-session for authentication

## Project Structure

```text
campus-voice/
├── app.js
├── server.js
├── config/
│   └── db.js
├── controllers/
│   ├── adminController.js
│   ├── authController.js
│   └── feedbackController.js
├── middleware/
│   ├── auth.js
│   └── csrf.js
├── lib/
│   └── feedbackValidation.js
├── models/
│   ├── feedbackModel.js
│   └── userModel.js
├── public/
│   ├── css/
|   |   └── style.css
│   └── js/
|       └── theme.js
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── feedbackRoutes.js
│   └── reportRoutes.js
├── views/
│   ├── admin-dashboard.ejs
│   ├── error.ejs
│   ├── feedback-details.ejs
│   ├── home.ejs
│   ├── login.ejs
│   ├── reports.ejs
│   ├── student-dashboard.ejs
│   ├── submit.ejs
│   ├── success.ejs
│   ├── track.ejs
│   ├── users.ejs
│   └── partials/
|       ├── footer.ejs
|       └── header.ejs
├── tests/
│   ├── feedbackValidation.test.js
│   ├── routes.test.js
│   └── setup/
│       └── reset-test-db.js
├── vitest.config.js
├── campus.db
├── package.json
├── LICENSE
└── README.md
```

## Roles and Access

- Student: can submit feedback and view their own submissions
- Teacher: same general access as student in the app workflow
- Admin: manages users and reviews general feedback
- Guidance: exclusively reviews safety and bullying/well-being concerns assigned to that role

## Getting Started

Use Node.js 20 or later.

1. Install dependencies:

```bash
npm install
```

2. Start the application in development mode (restarts when files change):

```bash
npm run dev
```

For a normal start without file watching, use `npm start`.

3. Open the app in your browser:

```text
http://localhost:3000
```

## Environment Setup

Set a private session secret before starting the app. Generate a random value:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create an ignored `.env` file in the project root and paste the generated value:

```env
SESSION_SECRET=paste-generated-value-here
PORT=3000
DB_FILE=campus.db
```

The app refuses to start without `SESSION_SECRET`. `.env` is ignored by `.gitignore`; do not commit it.

## Demo Accounts

The database seeds demo accounts automatically on first run. You can use the following login credentials:

- Admin: `admin@school.edu` / `password123`
- Guidance: `guidance@school.edu` / `password123`
- Student: `student@school.edu` / `password123`
- Teacher: `teacher@school.edu` / `password123`

## Main Routes

- `/` - Home page
- `/submit` - Submit feedback or suggestion
- `/track` - Track a submission by code
- `/login` - Staff login
- `/student/dashboard` - Student and teacher submissions
- `/admin/dashboard` - Admin dashboard
- `/guidance/dashboard` - Guidance dashboard
- `/admin/users` - Manage users
- `/reports` - Reports overview

## Testing the roles locally

Use the demo account for each role to test its workflows:

- Student and teacher: submit named feedback, then view it under **My submissions**.
- Admin: review general submissions, filter by category/status/keyword, reply or resolve items, manage user accounts, and view reports.
- Guidance: review safety and well-being submissions assigned to Guidance, reply or resolve them, and view role-scoped reports.
- High-urgency Guidance items appear first. Admins receive 403 when opening or responding to Guidance-only items.
- Anonymous submissions are not linked to the submitter's account and store the date only; use their tracking code to check status.

The database and demo accounts are initialized automatically the first time the app starts with an empty database. Existing database contents are preserved.

## Automated tests

The test suite uses Vitest and Supertest with a separate SQLite database; MySQL is not required for this application. The setup refuses to reset any database except `.test-data/campus-voice.test.db`.

```powershell
Copy-Item .env.test.example .env.test
npm test -- --reporter=verbose
```

The database is reset and seeded before every test run. Tests cover validation boundaries, login/session behavior, CSRF protection, role access, feedback ownership, and valid/invalid submissions. `.env.test` and the test database are ignored by Git.

## Notes

- Feedback categories include academics, facilities, safety, bullying/well-being, teacher concerns, canteen, extracurriculars, and general suggestions.
- Safety and well-being items are routed to guidance by default.
- Anonymous submissions store neither a user ID nor an IP address, and their creation date is stored without a precise time.
- The app uses SQLite with WAL mode for persistent local data storage.

## Activity 1 known issues and handoff

- DEF-001 through DEF-005 were fixed locally and retested; see the test matrix and defect log.
- NFR-1 was measured only on localhost, not a standard mobile-data connection. NFR-7 school-hours availability requires a hosted environment and remains unverified.
- The AI-assisted development log was reconstructed from the available conversation and needs group confirmation.
- Have a group member perform a cold peer review before submission.
- The H-01–H-15 deferrals in [triage.md](docs/testing/triage.md) belong to the handout's separate Campus Document Request System scenario, not this application.

Activity 1 deliverables: [test cases](docs/testing/test-cases.md), [defect log](docs/testing/defect-log.md), [triage](docs/testing/triage.md), [AI-assisted development log](docs/AI-assisted-development-log.md), and [evidence](docs/evidence/).

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

