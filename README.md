# JRCB Student and Teacher Records

A Node.js and Express application for managing student and teacher records with MongoDB and Mongoose. It provides browser pages and JSON CRUD APIs, with server side search, filtering, and pagination.

## Features

- Create, list, find by ID, edit, and delete students and teachers.
- Search student records by name, email, course, or MongoDB ID.
- Search teacher records by name, email, subject, department, or MongoDB ID.
- Filter students by course and year level, and teachers by subject and department.
- Paginate either record list (default 10 records; maximum 100 per page).
- Validate required fields and return consistent client errors for invalid input, duplicate email, and missing records.
- Store configuration in environment variables for local and hosted deployments.

## Technology

- Node.js and Express
- MongoDB Atlas or a local MongoDB server
- Mongoose
- HTML, CSS, and browser JavaScript

## Requirements

- Node.js 20 or newer
- npm
- MongoDB locally or a MongoDB Atlas database

## Install and run locally

1. Clone the repository and open its root folder.
2. Install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env` and set the MongoDB connection string. For Atlas, use the connection string provided by the Atlas deployment and replace its database username, password, and database name as needed.

   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/student_management
   AUTH_USERNAME=admin
   AUTH_PASSWORD=admin123
   AUTH_SECRET=replace-with-a-long-random-secret
   ```

4. Start the application:

   ```sh
   npm start
   ```

   For development with automatic restarts, use `npm run dev`.

5. Open `http://localhost:3000` and sign in. The default local credentials are `admin` / `admin123`; set `AUTH_USERNAME`, `AUTH_PASSWORD`, and a long random `AUTH_SECRET` in the deployment environment to customize them. Student records are at `/students`; teacher records are at `/teachers`.

The server listens on the port supplied by the host (or `3000` locally), binds to all interfaces for hosting, and waits for MongoDB before accepting requests. `/health` returns a small health response for deployment checks.

## API

Student and teacher APIs use the same operations. Replace `students` with `teachers` for teacher records. The app also retains `/students/api` and `/teachers/api` aliases for its bundled pages.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/students?page=1&limit=10` | List records with pagination metadata |
| GET | `/api/students?q=search&page=1&limit=10` | Search by name, email, course/subject, department, or record ID |
| GET | `/api/students/:id` | Retrieve one record by MongoDB ID |
| POST | `/api/students` | Create a record |
| PUT | `/api/students/:id` | Update a record |
| DELETE | `/api/students/:id` | Delete a record |

Student list filters: `course` and `yearLevel` (`1` through `4`). Teacher list filters: `subject` and `department`. Search and filters can be combined with pagination.

Student JSON fields:

```json
{ "name": "Alex Doe", "email": "alex@example.com", "course": "BSIT", "yearLevel": 1 }
```

Teacher JSON fields:

```json
{ "name": "Jordan Lee", "email": "jordan@example.com", "subject": "Web Development", "department": "Information Technology" }
```

List responses have a `data` array and a `pagination` object containing `page`, `limit`, `total`, and `pages`. Create, detail, and update responses return the record; delete responses return a confirmation message.

## Deploy to GitHub and Render with Atlas

1. Create a MongoDB Atlas cluster and database user. Configure Atlas Network Access to allow the deployed Render service to connect. Keep the database password private.
2. Commit the project to GitHub. `.env` and `node_modules` are excluded by `.gitignore`; never commit database credentials.
3. In Render, create a Web Service from the GitHub repository. The included `render.yaml` configures `npm install`, `npm start`, and `/health` as the health check.
4. Add `MONGO_URI` to the Render service environment using the Atlas connection string. Set `NODE_ENV` to `production` if not already set by the blueprint. Do not put the connection string in source control.
5. Deploy and visit the Render service URL. Check `/health`, `/students`, and `/teachers`.

## Project structure

```text
config/       MongoDB connection
controllers/  Student and teacher request logic
middleware/   Centralized API error handling
models/       Mongoose schemas
public/       Student and teacher management pages
routes/       API and page routes
app.js        Express configuration and server startup
```

