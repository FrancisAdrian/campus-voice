# AI-Assisted Development Log

This log records AI-assisted work that was substantial enough to require test coverage.

| AI entry | Feature / files | AI-assisted work | Test cases |
| --- | --- | --- | --- |
| AI-01 | PostgreSQL migration (`config/db.js`, `models/*.js`, `package.json`) | Converted SQLite schema and CRUD calls to PostgreSQL, added schema initialization and demo seeding | TC-01, TC-13, TC-20, TC-22, TC-37, TC-40 |
| AI-02 | Async route error handling (`middleware/asyncRoute.js`, `routes/*.js`) | Wrapped async controllers so rejected promises reach Express error handling | TC-10, TC-24 |
| AI-03 | Admin dashboard scope naming (`controllers/adminController.js`, `views/admin-dashboard.ejs`) | Renamed the EJS `scope` variable to avoid EJS's deprecated `scope` option warning | TC-09 |
| AI-04 | PostgreSQL model query conversion (`models/feedbackModel.js`) | Converted parameter placeholders, filtering, statistics and query results to PostgreSQL/pg | TC-11, TC-19 |
