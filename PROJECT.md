# LMS — Learning Management System

## Project Overview

A full-stack, role-based Learning Management System (LMS) that allows instructors to create and manage courses, students to discover and learn from them, and admins to oversee the platform. Includes a personalized course recommendation engine, multi-step student onboarding, Google OAuth, video/PDF lesson delivery, quizzes with auto-scoring, and Cloudinary-based file uploads.

---

## Project Type

- **Type:** Full-Stack Web Application (SPA + REST API)
- **Architecture:** Client-Server (decoupled frontend and backend)
- **Auth Model:** JWT-based stateless authentication + Google OAuth 2.0
- **Deployment Target:** Development (localhost), production-ready structure

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.3.1 | UI library |
| Vite | 5.4.3 | Build tool / dev server |
| React Router DOM | 6.26.2 | Client-side routing |
| Redux Toolkit | 2.3.0 | Global state management |
| React Redux | 9.1.2 | React-Redux bindings |
| Axios | 1.7.7 | HTTP client |
| @react-oauth/google | 0.13.5 | Google OAuth UI component |
| Tailwind CSS | 3.4.11 | Utility-first CSS framework |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | — | Runtime |
| Express | 4.19.2 | Web framework |
| Mongoose | 8.5.1 | MongoDB ODM |
| JSON Web Token | 9.0.2 | Stateless auth tokens |
| bcryptjs | 2.4.3 | Password hashing |
| google-auth-library | 10.6.2 | Google ID token verification |
| Multer | 2.1.1 | File upload middleware |
| Cloudinary SDK | 2.10.0 | Cloud media hosting |
| Morgan | 1.10.0 | HTTP request logging |
| CORS | 2.8.5 | Cross-origin support |
| dotenv | 16.4.5 | Environment variable loader |
| nodemon | 3.1.4 | Dev auto-restart |

### Services / Integrations
| Service | Purpose |
|---|---|
| MongoDB Atlas (or local) | Primary database |
| Cloudinary | Video, image, and PDF hosting |
| Google Cloud Console (OAuth 2.0) | Google sign-in / sign-up |

### Dev Tooling
- **concurrently** — runs frontend and backend servers in parallel from root
- Root-level `package.json` with unified scripts (`dev`, `install:all`)

---

## User Roles

| Role | Description |
|---|---|
| **Student** | Browses/enrolls in courses, watches lessons, takes quizzes, writes reviews |
| **Instructor** | Creates and manages courses, lessons, and quizzes; views analytics |
| **Admin** | Full platform oversight — manages all users and courses, views platform stats |

---

## Key Features

### Authentication & Onboarding
- Email + password registration with role selection (Student / Instructor)
- JWT-based login with token stored in `localStorage`
- **Google OAuth 2.0** sign-in / sign-up (students only on register; all roles on login)
  - Client-side Google ID token → verified server-side → issues platform JWT
  - Existing email accounts automatically linked to Google ID on first Google login
- **5-step onboarding wizard** for new students:
  1. Learning goal (Get a job / Upskill / Personal interest / Academic)
  2. Topic interests (multi-select: Web Dev, Data Science, Mobile Dev, Design, Business, etc.)
  3. Experience level (Beginner / Intermediate / Advanced)
  4. Weekly hours available
  5. Budget preference (Free only / Under $50 / No limit)
- Onboarding gate: students redirected to `/onboarding` until completed

### Course Recommendation Engine
- Content-based filtering using student onboarding answers
- **3-pass progressive fallback** (always stays within selected categories):
  - Pass 1: Category match + exact level + budget filter
  - Pass 2: Category match + budget filter (relaxes level)
  - Pass 3: Category match only (relaxes budget)
  - Empty state shown if no courses in selected categories — never recommends unrelated content
- Sort: `averageRating DESC`, `totalReviews DESC`
- Max 8 recommended courses per student

### Course Management (Instructor)
- Create / edit / delete courses (title, description, thumbnail, category, level, price, tags)
- Publish / unpublish toggle controls student visibility
- Cascade delete: removing a course also removes its lessons and enrollments
- Instructor dashboard with aggregated stats:
  - Total courses, total students enrolled, total lessons, total quizzes, potential revenue
  - Per-course breakdown with student/lesson/quiz counts

### Lesson Delivery
- Lessons support three content types: **video** (mp4/webm), **PDF**, **embed** (URL)
- Files uploaded via Multer → Cloudinary (500 MB limit)
- Lesson reordering with explicit `order` field
- Access control: only enrolled students or the course instructor can view lessons
- Progress tracking: student marks lessons complete; progress % auto-calculated
- Course marked `completedAt` when progress reaches 100%

### Quiz System
- Instructors create multi-question quizzes (each question has exactly 4 options, 1 correct)
- Students can attempt each quiz **once** (unique compound index: student + quiz)
- Auto-scoring on submission; correct answers revealed after attempt
- Instructor quiz performance view: per-student scores, pass rates, aggregated analytics
- Correct answers hidden from students until after submission

### Enrollment
- Students enroll in published courses only
- Duplicate enrollment prevented at DB level (unique index)
- `getMyEnrollments` returns full course + instructor details + progress
- Unenroll available to students

### Reviews & Ratings
- Students can submit a rating (1–5) + comment per enrolled course
- Upsert logic: students can update their existing review
- `averageRating` and `totalReviews` on Course auto-recalculated after every review change
- Admin and review owner can delete reviews

### Course Announcements
- Instructors post announcements (title + body) to enrolled students per course
- Students see announcements in the lesson viewer sidebar (purple section)
- Access control: only enrolled students or the course instructor/admin can read announcements
- Instructor must own the course to create or delete announcements
- Announcements sorted newest-first; `ManageAnnouncementsPage` with inline form and delete

### Admin Panel
- Platform stats: total users, total courses, published courses, total enrollments
- Manage all users: search by name/email, change roles, delete accounts
- Manage all courses: view and delete any course regardless of instructor

### File Uploads
- Single unified upload endpoint (`POST /api/upload`)
- MIME-type detection routes files to correct Cloudinary folder:
  - Images → `lms/images`
  - PDFs → `lms/pdfs`
  - Videos → `lms/videos`
- Returns `{url, fileType, duration}` for use in lesson forms

---

## Data Models

| Model | Key Fields |
|---|---|
| **User** | name, email, googleId, password (conditional), role, avatar, interests[], learningGoal, experienceLevel, weeklyHours, budgetPreference, onboardingCompleted |
| **Course** | title, description, thumbnail, category, level, price, tags[], instructor (ref), isPublished, averageRating, totalReviews |
| **Lesson** | course (ref), title, videoUrl, fileType, content, order, duration |
| **Quiz** | course (ref), title, questions[{question, options[4], correctAnswer}], createdBy (ref) |
| **QuizAttempt** | student (ref), quiz (ref), course (ref), answers[], score, total — unique per student+quiz |
| **Enrollment** | student (ref), course (ref), completedLessons[] (ref), progress, completedAt — unique per student+course |
| **Review** | student (ref), course (ref), rating (1–5), comment — unique per student+course |
| **Announcement** | course (ref), instructor (ref), title (max 120), body (max 1000), timestamps |

---

## API Endpoints Summary

### Auth — `/api/auth`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Email/password registration |
| POST | `/login` | Public | Email/password login |
| GET | `/me` | Protected | Get current user |
| POST | `/onboarding` | Protected | Save onboarding answers |
| POST | `/google` | Public | Google OAuth login/signup |

### Courses — `/api/courses`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | Public | Paginated course catalog with filters |
| GET | `/recommended` | Student | Personalized recommendations |
| GET | `/my` | Instructor/Admin | Instructor's own courses |
| GET | `/admin/all` | Admin | All courses on platform |
| GET | `/instructor/dashboard` | Instructor/Admin | Dashboard stats + course data |
| GET | `/:id` | Public | Single course detail |
| POST | `/` | Instructor/Admin | Create course |
| PUT | `/:id` | Instructor/Admin | Update course |
| PUT | `/:id/publish` | Instructor/Admin | Toggle publish |
| DELETE | `/:id` | Instructor/Admin | Delete course (cascade) |

### Lessons — `/api/courses/:courseId/lessons`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | Enrolled/Instructor | List lessons |
| GET | `/:lessonId` | Enrolled/Instructor | Single lesson |
| POST | `/` | Instructor/Admin | Create lesson |
| PUT | `/:lessonId` | Instructor/Admin | Update lesson |
| PUT | `/:lessonId/reorder` | Instructor/Admin | Change lesson order |
| DELETE | `/:lessonId` | Instructor/Admin | Delete lesson |

### Enrollments — `/api/enrollments`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/` | Student | Enroll in course |
| GET | `/my` | Student | My enrollments |
| GET | `/course/:courseId` | Instructor/Admin | Students in a course |
| POST | `/progress` | Student | Mark lesson complete |
| DELETE | `/:courseId` | Student | Unenroll |

### Quizzes — `/api/quizzes`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/course/:courseId` | Protected | Quizzes for a course |
| GET | `/course/:courseId/performance` | Instructor/Admin | Student performance analytics |
| GET | `/:id` | Protected | Single quiz |
| GET | `/:id/attempt` | Student | My quiz attempt |
| POST | `/` | Instructor/Admin | Create quiz |
| PUT | `/:id` | Instructor/Admin | Update quiz |
| DELETE | `/:id` | Instructor/Admin | Delete quiz |
| POST | `/:id/attempt` | Student | Submit quiz (once only) |

### Reviews — `/api/reviews`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/course/:courseId` | Public | Reviews for a course |
| POST | `/course/:courseId` | Student | Submit/update review |
| DELETE | `/:id` | Student/Admin | Delete review |

### Announcements — `/api/announcements`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/course/:courseId` | Enrolled/Instructor/Admin | Announcements for a course |
| POST | `/course/:courseId` | Instructor/Admin (owner) | Create announcement |
| DELETE | `/:id` | Instructor/Admin (owner) | Delete announcement |

### Users — `/api/users`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | Admin | All users (paginated + search) |
| GET | `/:id` | Admin | Single user |
| PUT | `/:id/role` | Admin | Change user role |
| DELETE | `/:id` | Admin | Delete user |
| PUT | `/profile/me` | Protected | Update own profile |

### Other
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/upload` | Protected | Upload file to Cloudinary |
| GET | `/api/admin/stats` | Admin | Platform-wide statistics |

---

## Frontend Routing

| Path | Role | Page |
|---|---|---|
| `/` | Public | Home / Landing |
| `/courses` | Public | Course Catalog |
| `/courses/:id` | Public | Course Detail |
| `/login` | Public | Login |
| `/register` | Public | Register |
| `/onboarding` | Student | Onboarding Wizard |
| `/student/dashboard` | Student | Student Dashboard |
| `/student/my-courses` | Student | My Courses |
| `/student/courses/:courseId/lessons/:lessonId` | Student | Lesson Viewer |
| `/student/courses/:courseId/quizzes/:quizId` | Student | Quiz Attempt |
| `/instructor/dashboard` | Instructor/Admin | Instructor Dashboard |
| `/instructor/courses` | Instructor/Admin | Manage Courses |
| `/instructor/courses/new` | Instructor/Admin | Create Course |
| `/instructor/courses/:id/edit` | Instructor/Admin | Edit Course |
| `/instructor/courses/:id/lessons` | Instructor/Admin | Manage Lessons |
| `/instructor/courses/:id/lessons/new` | Instructor/Admin | Create Lesson |
| `/instructor/courses/:courseId/quizzes` | Instructor/Admin | Manage Quizzes |
| `/instructor/courses/:courseId/quizzes/new` | Instructor/Admin | Create Quiz |
| `/instructor/courses/:courseId/quizzes/performance` | Instructor/Admin | Quiz Analytics |
| `/instructor/courses/:courseId/announcements` | Instructor/Admin | Manage Announcements |
| `/admin/dashboard` | Admin | Admin Dashboard |
| `/admin/users` | Admin | Manage Users |
| `/admin/courses` | Admin | Manage All Courses |
| `/profile` | Protected | Profile Settings |

---

## Environment Variables

### `server/.env`
```
PORT=5000
MONGO_URI=<mongodb-connection-string>
JWT_SECRET=<secret-key>
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=<cloudinary-cloud-name>
CLOUDINARY_API_KEY=<cloudinary-api-key>
CLOUDINARY_API_SECRET=<cloudinary-api-secret>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
```

### `client/.env`
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=<google-oauth-client-id>
```

---

## Project Structure

```
lms/
├── package.json              # Root scripts (dev, install:all) using concurrently
├── server/
│   ├── server.js             # Express entry point
│   ├── config/
│   │   ├── db.js             # MongoDB connection
│   │   └── cloudinary.js     # Cloudinary SDK init
│   ├── models/               # Mongoose schemas (User, Course, Lesson, Quiz, QuizAttempt, Enrollment, Review, Announcement)
│   ├── controllers/          # Business logic (auth, user, course, lesson, enrollment, quiz, review, announcement, upload)
│   ├── routes/               # Express routers (auth, user, course, lesson, enrollment, quiz, review, announcement, admin, upload)
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT verification → req.user
│   │   ├── roleMiddleware.js  # Role-based access control
│   │   └── uploadMiddleware.js# Multer config (500 MB, MIME filter)
│   └── utils/
│       └── generateToken.js  # JWT signing helper
└── client/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx           # App root: GoogleOAuthProvider → Redux → Router
        ├── App.jsx            # Route definitions with ProtectedRoute + RoleRoute
        ├── api/
        │   └── axiosInstance.js # Axios with auth interceptors
        ├── store/
        │   ├── index.js       # Redux store
        │   └── slices/        # authSlice, courseSlice, lessonSlice, enrollmentSlice, quizSlice, reviewSlice, announcementSlice
        ├── hooks/
        │   └── useAuth.js     # Auth state selector
        ├── pages/
        │   ├── public/        # HomePage, CourseCatalogPage, CourseDetailPage
        │   ├── auth/          # LoginPage, RegisterPage, OnboardingPage
        │   ├── student/       # StudentDashboard, MyCoursesPage, LessonViewPage, QuizAttemptPage
        │   ├── instructor/    # InstructorDashboard, ManageCoursesPage, CourseFormPage, ManageLessonsPage, LessonFormPage, ManageQuizzesPage, QuizFormPage, QuizPerformancePage, ManageAnnouncementsPage
        │   ├── admin/         # AdminDashboard, ManageUsersPage, ManageAllCoursesPage
        │   ├── ProfilePage.jsx
        │   └── NotFoundPage.jsx
        └── components/
            ├── common/        # Navbar, Footer, ProtectedRoute, RoleRoute, Spinner, Toast, StarRating
            ├── dashboard/     # StatCard, ProgressBar, EnrolledCourseRow
            ├── course/        # CourseCard, CourseGrid, SearchBar, CourseFilters
            └── lesson/        # LessonPlayer, LessonSidebar
```

---

## Running the Project

```bash
# Install all dependencies (root, server, client)
npm run install:all

# Start both servers (runs on localhost:5000 + localhost:5173)
npm run dev
```
