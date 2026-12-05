# FitSync Software Requirements Specification (v1.0, locked)

> Read-only for Claude Code. Propose changes in chat; the human updates this file and adds a DECISIONS.md entry.

## 1. Introduction

### 1.1 Purpose

This document specifies the software requirements for **FitSync, release 1.0**, a web-based, AI-powered personal health and fitness management system. It covers the complete system: the Member web application, the Coach module, the Gym Staff (administration) module, the AI Assistant, and the backend Web API and database that serve them. It is written for the development team, the project supervisor, and testers, and it is the baseline for the Software Design Specification (SDS), implementation, and testing.

### 1.2 Document Conventions

- The word **shall** marks a mandatory requirement. **Should** marks a desirable requirement.
- Functional requirements are written as use cases, numbered **UC-01** to **UC-33**. Nonfunctional requirements are numbered by category: **PR** (performance), **SR** (safety), **SEC** (security), **QA** (quality attribute), **BR** (business rule), **OR** (other).
- Every use case has its own priority: **High** (needed for release 1.0 MVP), **Medium** (planned for release 1.0 after the MVP), **Low** (included if time allows). Priorities are not inherited between requirements.
- The three user roles are always written with capitals: **Member**, **Coach**, **Gym Staff**. "User" means any of the three.
- Terms and abbreviations are defined in Section 6 (Glossary).

### 1.3 Product Scope

FitSync lets people track and manage their daily activity, workouts, nutrition, hydration, sleep, and body progress from one personalized dashboard. Coaches use it to follow their clients, assign workouts, and answer weekly check-ins. Gym Staff use it to manage members, coaches, and the shared catalogue of exercises, workouts, programs, and dishes. An AI Assistant answers questions using the user's own data, and only the data their role is allowed to see.

**Objectives:**

1. Replace scattered fitness apps, notebooks, and spreadsheets with one system for training, nutrition, sleep, and progress.
2. Give Members clear daily feedback through a dashboard and an AI Assistant.
3. Help Coaches spot inactive clients early and guide them through assigned workouts and weekly check-ins.
4. Give the gym one place to manage its members, coaches, and content.

**Benefits:** better habit tracking for Members, less manual follow-up for Coaches, and a single source of truth for the gym.

**Out of scope for release 1.0:** native mobile apps, direct integration with smartwatches or fitness trackers, online payments and subscription billing, languages other than English, and scaling infrastructure (load balancer, multiple API servers, cache, message queue and workers, database read replicas), which will be added in a later release when the number of users grows.

### 1.4 References

| # | Title | Author / Source | Version / Date |
| --- | --- | --- | --- |
| 1 | FitSync Project Proposal (Visual Programming) | Team PrinceTech | 2026 |
| 2 | System Specification Document Template | University department | Current |
| 3 | IEEE Std 830-1998, Recommended Practice for Software Requirements Specifications | IEEE | 1998 |
| 4 | [Kinora fitness dashboard (reference product studied)](https://www.aniq-ui.com/en/templates/next-js-fitness-dashboard-template) | Aniq UI | Accessed 2026-12-04 |
| 5 | [Next.js documentation](https://nextjs.org/docs) | Vercel | Current |
| 6 | [ASP.NET Core documentation](https://learn.microsoft.com/aspnet/core) | Microsoft | Current |
| 7 | [PostgreSQL documentation](https://www.postgresql.org/docs/) | PostgreSQL Global Development Group | Current |

## 2. Overall Description

### 2.1 Product Perspective

FitSync is a **new, self-contained product**. It is not a replacement for an existing system. Its design is informed by a study of a commercial fitness dashboard (Reference 4), but FitSync is built from scratch by the team.

The system has five major components:

1. **Web Client** (Next.js): the browser application used by all three roles. It shows a different dashboard and menu for Member, Coach, and Gym Staff.
2. **Web API** (ASP.NET Core): receives every request from the Web Client, checks the user's identity and role, applies business rules, and reads or writes data.
3. **Database** (PostgreSQL): stores users, logs, catalogue content, coaching data, and AI conversations.
4. **AI Service** (external large language model API): generates AI Assistant answers. It never accesses the database directly; it only receives data that the Web API sends for the current user.
5. **File Storage**: stores profile pictures and progress photos.

In release 1.0 the system runs on a single server with one Web API instance and one database, behind an Nginx reverse proxy. Scaling components (load balancer, multiple API servers, cache, session store, message queue with workers, and database read replicas) are planned for future releases and are not part of this SRS.

The major components and their connections: the user's browser talks only to the Web Client and the Web API over HTTPS. The Web API is the only component that talks to the Database, File Storage, and AI Service. A component diagram is provided in the SDS (Software Architecture).

### 2.2 Product Functions

The major functions, grouped by feature (details in Section 4):

- **User Management:** register, log in, log out, reset password, manage profile and settings.
- **Member Dashboard:** a daily summary of steps, calories, water, sleep, and the next workout.
- **Workouts:** view the workout plan, perform and log a workout session, browse the exercise library, view exercise details, add exercises to today's workout.
- **Nutrition:** log food with calories and macronutrients, log water, plan meals and generate a grocery list.
- **Health and Progress:** log sleep, log activity, record body measurements, upload progress photos, set goals.
- **Coaching:** weekly check-ins, coach dashboard, client list, workout assignment, check-in replies, coach-client messaging.
- **AI Assistant:** answer questions using the user's own data (Member) or roster data (Coach).
- **Administration:** manage members, coaches and coach assignments, the exercise catalogue, workouts, programs, dishes, and community content.
- **Community:** join groups and challenges, view leaderboards.

*[Figure 1: FitSync top-level use case diagram: see the Word document]*

Figure 1 shows the top-level use case diagram. The Member uses eight features, the Coach uses User Management, Coaching, and the AI Assistant, and Gym Staff use User Management and Administration. Detailed use cases are in Section 4.

### 2.3 User Classes and Characteristics

| User class | Description | Frequency of use | Functions used | Technical expertise | Privilege level | Importance |
| --- | --- | --- | --- | --- | --- | --- |
| Member | A person who trains and wants to track their health and fitness | Daily | Dashboard, workouts, nutrition, health, check-ins, AI Assistant, community | Basic: can use a website and a smartphone | Own data only | Primary (most important) |
| Coach | A trainer who guides a roster of assigned Members | Daily on working days | Coach dashboard, client data, workout assignment, check-in replies, messaging, AI Assistant | Basic to intermediate | Own profile plus data of Members assigned to them | Secondary |
| Gym Staff | Back-office employee who manages the gym's users and content | Weekly | Member and coach management, catalogue management, community management | Intermediate | All members, coaches, and catalogue content; no access to private health logs beyond what is needed for account management | Secondary |

### 2.4 Operating Environment

- **Client:** any modern web browser (latest two versions of Google Chrome, Mozilla Firefox, Microsoft Edge, Safari) on Windows, macOS, Linux, Android, or iOS. Screen widths from 360 px (mobile) to 1920 px (desktop).
- **Server:** one Linux virtual private server (Ubuntu 22.04 LTS or later) running Docker and Docker Compose.
- **Runtime:** Node.js 20 LTS or later for the Next.js Web Client; .NET 8 or later for the ASP.NET Core Web API.
- **Database:** PostgreSQL 15 or later.
- **Network:** internet access is required. The system does not work offline.

### 2.5 Design and Implementation Constraints

1. The Web Client shall be built with Next.js, React, TypeScript, and the shadcn/ui component library.
2. The Web API shall be built with C# and ASP.NET Core Web API, following a REST style.
3. The database shall be PostgreSQL.
4. All components shall run in Docker containers managed by Docker Compose on a single server, behind an Nginx reverse proxy.
5. Release 1.0 shall use one Web API instance and one database. Load balancing, multiple servers, caching, message queues and workers, and read replicas are out of scope for release 1.0 (see Section 1.3), but the Web API shall be stateless so they can be added later (QA-08).
6. The AI Assistant depends on a third-party language model API. Each request costs money and has rate limits, so AI usage per user shall be limited (see BR-08).
7. Source code shall be version-controlled with Git and hosted on GitHub.
8. The project shall be completed by a team of two students within one academic semester.

### 2.6 User Documentation

The following documentation shall be delivered with the software:

1. **User Manual** (PDF): one chapter per role (Member, Coach, Gym Staff) with screenshots of each task.
2. **In-app help:** short hints and empty-state messages on each page (for example, "No meals logged today. Tap Add food to start.").
3. **Installation and Deployment Guide** (Markdown in the GitHub repository): how to run the system locally and on the server with Docker Compose.
4. **API Documentation:** automatically generated Swagger / OpenAPI page for the Web API.

### 2.7 Assumptions and Dependencies

**Assumptions:**

1. Users have a stable internet connection and a modern browser.
2. Members enter activity, sleep, and food data manually; no wearable device integration is available in release 1.0.
3. Nutrition values (calories, macronutrients) for dishes in the catalogue are entered by Gym Staff and are assumed correct.
4. One Member is assigned to at most one Coach at a time.
5. A Linux VPS will be available for deployment (not yet confirmed).

**Dependencies:**

1. A third-party AI provider API (for example OpenAI or Google Gemini) and a valid API key.
2. An email delivery service (SMTP) for password reset emails.
3. Open-source libraries: Next.js, React, shadcn/ui, ASP.NET Core, Entity Framework Core, PostgreSQL, Nginx, Docker.

If any assumption proves false, for example no VPS becomes available, the affected requirements shall be reviewed and this document updated.

## 3. External Interface Requirements

### 3.1 User Interfaces

1. The system shall provide a responsive web interface that works on screens from 360 px to 1920 px wide.
2. After login, each role shall see its own layout: a left sidebar menu (collapsed to a bottom or hamburger menu on mobile), a top bar with the user's name, profile picture, theme toggle, and a Log out button, and a main content area.
3. **Member menu:** Dashboard, Workouts, Exercise Library, Nutrition, Sleep, Activity, Progress, Coach (check-ins and messages), AI Assistant, Community, Settings.
4. **Coach menu:** Dashboard, My Clients, Check-ins, Messages, AI Assistant, Settings.
5. **Gym Staff menu:** Dashboard, Members, Coaches, Content (Exercises, Workouts, Programs, Dishes), Community, Settings.
6. The interface shall support light and dark themes.
7. All forms shall validate input before submission and show an error message in red directly below the field that is wrong (for example, "Email is required").
8. Success and failure of an action shall be shown with a short notification (toast) at the top right of the screen for 4 seconds.
9. Every page that loads data shall show a loading indicator while waiting and a friendly empty-state message when there is no data.
10. Destructive actions (delete, deactivate) shall ask for confirmation in a dialog before they are performed.
11. The interface shall follow the shadcn/ui component style for consistency. Screen wireframes are provided in the SDS (User Interface Design).

### 3.2 Hardware Interfaces

FitSync has no direct hardware interfaces. It runs in a web browser on the user's existing device (desktop, laptop, tablet, or smartphone) and uses only standard input devices: keyboard, mouse, and touchscreen. Progress photos are uploaded from the device's file system or camera through the browser's standard file picker. Integration with wearable devices is out of scope for release 1.0.

### 3.3 Software Interfaces

| Component | Name and version | Purpose | Data in / out |
| --- | --- | --- | --- |
| Web Client framework | Next.js 15+ with React 19, TypeScript | Renders all screens | Sends user actions to the Web API; receives JSON data |
| Web API framework | ASP.NET Core 8+ (C#) | Business logic and REST endpoints | Receives JSON requests; returns JSON responses |
| ORM | Entity Framework Core 8+ | Maps C# classes to database tables | Reads and writes all persistent data |
| Database | PostgreSQL 15+ | Persistent storage | All user, log, catalogue, and coaching data |
| AI provider | Third-party LLM API (for example OpenAI or Google Gemini) | Generates AI Assistant answers | Out: the user's question plus a summary of their permitted data. In: answer text |
| Email service | SMTP provider | Sends password reset emails | Out: recipient email, reset link |
| File storage | Local server volume (S3-compatible storage in a later release) | Stores images | Out: image files (JPG, PNG); In: file URL |
| Reverse proxy | Nginx | Serves HTTPS and forwards requests to the Web Client and Web API | HTTP requests and responses |
| Operating system | Ubuntu Linux 22.04 LTS+ with Docker | Hosts all server components | — |

The Web API is the only component allowed to talk to the database, AI provider, email service, and file storage. The detailed API endpoints are documented in the SDS and in the generated Swagger documentation.

### 3.4 Communications Interfaces

1. All communication between the browser and the server shall use **HTTPS** (TLS 1.2 or higher). Plain HTTP requests shall be redirected to HTTPS.
2. The Web Client and Web API shall exchange data in **JSON** format over a **REST** API using the standard methods GET, POST, PUT, PATCH, and DELETE.
3. Every authenticated request shall carry a **JWT access token** in the `Authorization: Bearer` header.
4. API errors shall use standard HTTP status codes (400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 429 too many requests, 500 server error) with a JSON body containing a readable error message.
5. Coach-client messaging should use a real-time connection (WebSockets through ASP.NET Core SignalR). If the real-time connection is not available, messages shall still be delivered when the page is refreshed.
6. Password reset emails shall be sent through SMTP over TLS.
7. Calls to the AI provider shall use HTTPS, with the API key stored only on the server, never in the browser.

## 4. System Features

Functional requirements are organized by system feature. Each feature is described with use cases in the template format: ID, name, actor, pre-conditions, priority, basic flow, and alternative course of action.

**Use case summary**

| ID | Use case | Actor(s) | Priority |
| --- | --- | --- | --- |
| UC-01 | Register | Member | High |
| UC-02 | Log in | Member, Coach, Gym Staff | High |
| UC-03 | Log out | Member, Coach, Gym Staff | High |
| UC-04 | Reset password | Member, Coach, Gym Staff | Medium |
| UC-05 | Manage profile and settings | Member, Coach, Gym Staff | Medium |
| UC-06 | View member dashboard | Member | High |
| UC-07 | View workout plan | Member | High |
| UC-08 | Perform and log workout session | Member | High |
| UC-09 | Browse exercise library | Member | High |
| UC-10 | View exercise details | Member | High |
| UC-11 | Add exercise to today's workout | Member | High |
| UC-12 | Log food | Member | High |
| UC-13 | Log water | Member | High |
| UC-14 | Plan meals and generate grocery list | Member | Medium |
| UC-15 | Log sleep | Member | High |
| UC-16 | Log and view activity | Member | High |
| UC-17 | Record body measurements | Member | Medium |
| UC-18 | Upload progress photo | Member | Low |
| UC-19 | Set and track goal | Member | Medium |
| UC-20 | Submit weekly check-in | Member | Medium |
| UC-21 | View coach dashboard | Coach | Medium |
| UC-22 | View client details | Coach | Medium |
| UC-23 | Assign workout to client | Coach | Medium |
| UC-24 | Reply to check-in | Coach | Medium |
| UC-25 | Send message | Member, Coach | Low |
| UC-26 | Ask AI Assistant | Member, Coach | Low (final phase) |
| UC-27 | Manage members | Gym Staff | High |
| UC-28 | Manage coaches and assignments | Gym Staff | Medium |
| UC-29 | Manage exercise catalogue | Gym Staff | High |
| UC-30 | Manage workouts, programs and dishes | Gym Staff | High |
| UC-31 | Manage community content | Gym Staff | Low |
| UC-32 | Join group or challenge | Member | Low |
| UC-33 | View leaderboard | Member | Low |

### 4.1 User Management

Allows people to create an account and securely access FitSync according to their role.

#### UC-01 Register

| Field | Description |
| --- | --- |
| Use Case ID | UC-01 |
| Use Case Name | Register |
| Actor(s) | Member (visitor) |
| Pre-Conditions | The visitor is not logged in and does not already have an account. |
| Priority | High |
| Basic Flow | A visitor creates a Member account by entering personal details, and is logged in. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Visitor opens the Sign Up page, enters full name, email, password, confirm password, date of birth, gender, height (cm), and current weight (kg), ticks "I accept the Terms of Use and Privacy Policy", and clicks "Create account". | 2. System validates all fields, checks that the email is not already registered, stores the password as a secure hash, creates the account with the Member role, and logs the user in. |
| 3 | Member sees the onboarding screen and sets a daily calorie target, daily water target (glasses), and daily step target, or clicks "Use defaults". | 4. System saves the targets and displays the Member Dashboard. |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If any field is empty or invalid, the system highlights it with an error message and does not create the account. |
| 2.b | — | If the email is already registered, the system shows "An account with this email already exists" and a link to Log in. |
| 2.c | — | If the password is shorter than 8 characters or lacks a letter and a number, the system shows the password rules. |

Coach and Gym Staff accounts cannot self-register; they are created by Gym Staff (UC-28). The first Gym Staff account is created during installation.

#### UC-02 Log in

| Field | Description |
| --- | --- |
| Use Case ID | UC-02 |
| Use Case Name | Log in |
| Actor(s) | Member, Coach, Gym Staff |
| Pre-Conditions | The user has an active account and is not logged in. |
| Priority | High |
| Basic Flow | The user enters email and password and is taken to the dashboard for their role. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | User enters email and password in the relevant fields and clicks "Log in". | 2. System checks the credentials. If valid, it issues an access token and displays the dashboard for the user's role (Member, Coach, or Gym Staff). |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If the credentials are invalid, the system shows "Invalid email or password" and redisplays the login screen. |
| 2.b | — | After 5 unsuccessful attempts within 15 minutes, the account is locked for 15 minutes and the system shows when the user can try again. |
| 2.c | — | If the account has been deactivated by Gym Staff, the system shows "Your account is inactive. Please contact the gym." |

#### UC-03 Log out

| Field | Description |
| --- | --- |
| Use Case ID | UC-03 |
| Use Case Name | Log out |
| Actor(s) | Member, Coach, Gym Staff |
| Pre-Conditions | The user is logged in. |
| Priority | High |
| Basic Flow | The user ends their session. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | User clicks "Log out" in the top bar. | 2. System invalidates the user's session tokens and displays the login page. |

#### UC-04 Reset password

| Field | Description |
| --- | --- |
| Use Case ID | UC-04 |
| Use Case Name | Reset password |
| Actor(s) | Member, Coach, Gym Staff |
| Pre-Conditions | The user has an account and has forgotten the password. |
| Priority | Medium |
| Basic Flow | The user receives a reset link by email and sets a new password. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | User clicks "Forgot password?" on the login page, enters their email, and clicks "Send link". | 2. System shows "If this email is registered, a reset link has been sent" and emails a single-use link valid for 30 minutes. |
| 3 | User opens the link, enters and confirms a new password, and clicks "Reset password". | 4. System validates the password, saves its hash, invalidates the link and all existing sessions, and shows the login page with a success message. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the link is expired or already used, the system shows "This link is no longer valid" and offers to send a new one. |

#### UC-05 Manage profile and settings

| Field | Description |
| --- | --- |
| Use Case ID | UC-05 |
| Use Case Name | Manage profile and settings |
| Actor(s) | Member, Coach, Gym Staff |
| Pre-Conditions | The user is logged in. |
| Priority | Medium |
| Basic Flow | The user updates profile details, daily targets (Member only), password, theme, and notification preferences. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | User opens Settings. | 2. System displays the profile (name, picture, date of birth, gender, height), daily targets (Member only), theme, notification preferences, privacy ("Show me on leaderboards", Member only), and a Change password option. |
| 3 | User changes one or more values and clicks "Save". | 4. System validates and saves the changes and shows "Settings saved". |
| **Alt.** | **Actor Action** | **System Response** |
| 3.a | User chooses Change password and enters the current and new password. | System checks the current password. If correct, it saves the new one; otherwise it shows "Current password is incorrect". |
| 3.b | Member clicks "Download my data". | System generates a file of all the Member's data in JSON format and downloads it. |

### 4.2 Member Dashboard

Gives the Member a summary of today's progress in one screen.

#### UC-06 View member dashboard

| Field | Description |
| --- | --- |
| Use Case ID | UC-06 |
| Use Case Name | View member dashboard |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member sees today's totals compared with their targets, and their next workout. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member logs in or clicks "Dashboard". | 2. System calculates and displays: calories eaten vs target with protein, carbs, and fat; water glasses vs target; steps vs target; last night's sleep hours; today's or next assigned workout; a 7-day chart of calories and steps; and a short greeting message based on today's data. |
| 3 | Member clicks any card. | 4. System opens the related page (for example, the Nutrition card opens Nutrition). |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If no data is logged yet for today, each card shows 0 against the target and an "Add" shortcut. |

### 4.3 Workouts

Lets the Member follow a plan, perform workouts, and record every set.

#### UC-07 View workout plan

| Field | Description |
| --- | --- |
| Use Case ID | UC-07 |
| Use Case Name | View workout plan |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member sees today's workout, the week's schedule, and recent sessions. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member clicks "Workouts". | 2. System displays today's workout (name, exercises, sets, estimated duration), the 7-day schedule with each day's status (Upcoming, Done, Missed, Rest), and the last 10 completed sessions with date, duration, and calories burned. |
| 3 | Member clicks "Choose a program", selects a program from the catalogue, and clicks "Enroll". | 4. System enrolls the Member and fills the weekly schedule with that program's workouts. |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If the Member has no program and no assigned workout, the system shows "No plan yet" with a "Choose a program" button. |
| 3.a | Member is already enrolled in another program. | System asks for confirmation to switch; on confirmation, future workouts of the old program are removed. Completed sessions are kept. |

#### UC-08 Perform and log workout session

| Field | Description |
| --- | --- |
| Use Case ID | UC-08 |
| Use Case Name | Perform and log workout session |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in and has a workout for today (from a program, an assignment, or added exercises). |
| Priority | High |
| Basic Flow | The Member performs a workout, records weight, repetitions, and effort for each set, and saves the session. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member clicks "Start workout". | 2. System starts a session timer and shows the first exercise with a set table (set number, previous performance, weight in kg, repetitions, RPE 1–10, done checkbox). |
| 3 | Member enters weight and repetitions for a set and ticks "done". | 4. System saves the set and starts a rest timer (default 90 seconds). |
| 5 | Member repeats step 3 for all sets and exercises, then clicks "Finish workout". | 6. System saves the session with duration, total volume (kg × reps), and estimated calories burned, marks the workout as Done, and shows a summary. |
| **Alt.** | **Actor Action** | **System Response** |
| 3.a | Member clicks "Add set" or "Skip exercise". | System adds an empty set row, or marks the exercise as skipped and moves to the next one. |
| 5.a | Member closes the browser before finishing. | System keeps the unfinished session for 24 hours and offers "Resume workout" on the next visit. |
| 5.b | Member clicks "Cancel workout". | System asks for confirmation and discards the session without marking the workout as Done. |

#### UC-09 Browse exercise library

| Field | Description |
| --- | --- |
| Use Case ID | UC-09 |
| Use Case Name | Browse exercise library |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member searches and filters the exercises in the catalogue. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member clicks "Exercise Library". | 2. System displays all active exercises as cards with name, image, target muscle, equipment, and difficulty, 20 per page. |
| 3 | Member types in the search box and/or selects filters (muscle group, equipment, difficulty). | 4. System displays only the exercises that match. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If nothing matches, the system shows "No exercises found" and a "Clear filters" button. |

#### UC-10 View exercise details

| Field | Description |
| --- | --- |
| Use Case ID | UC-10 |
| Use Case Name | View exercise details |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in and is viewing the exercise library or a workout. |
| Priority | High |
| Basic Flow | The Member reads how to perform an exercise correctly. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member clicks an exercise. | 2. System displays the exercise name, image or video link, target and secondary muscles, equipment, difficulty, step-by-step form instructions, common mistakes, recommended sets and repetitions for each goal (strength, muscle gain, endurance, fat loss), alternative exercises, and the Member's own best previous performance. |

#### UC-11 Add exercise to today's workout

| Field | Description |
| --- | --- |
| Use Case ID | UC-11 |
| Use Case Name | Add exercise to today's workout |
| Actor(s) | Member |
| Pre-Conditions | The Member is viewing an exercise's details (UC-10). |
| Priority | High |
| Basic Flow | The Member adds an exercise to today's workout queue. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member clicks "Add to today's workout". | 2. System adds the exercise with its recommended sets to the end of today's workout and shows "Added to today's workout". |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If there is no workout today, the system creates a new custom workout for today containing this exercise. |
| 2.b | — | If the exercise is already in today's workout, the system shows "Already in today's workout". |

### 4.4 Nutrition

Lets the Member record what they eat and drink and plan their meals.

#### UC-12 Log food

| Field | Description |
| --- | --- |
| Use Case ID | UC-12 |
| Use Case Name | Log food |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member adds a food entry to a meal and sees updated daily totals. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Nutrition" and clicks "Add food" under a meal (Breakfast, Lunch, Dinner, Snack). | 2. System shows a search box for dishes from the catalogue and a "Custom food" option. |
| 3 | Member selects a dish, enters the quantity (servings or grams), and clicks "Add". | 4. System calculates calories, protein, carbs, and fat for that quantity, saves the entry with the time, and updates the daily totals, the macro split chart, and the remaining calories against the target. |
| **Alt.** | **Actor Action** | **System Response** |
| 3.a | Member chooses "Custom food" and enters name, calories, protein, carbs, and fat. | System validates that the values are non-negative numbers and saves the entry. |
| 4.a | Member edits or deletes an existing entry. | System updates or removes the entry (after confirmation for delete) and recalculates totals. |
| 4.b | — | If total calories exceed the target, the calories card turns amber and shows how much over the target the Member is. |

#### UC-13 Log water

| Field | Description |
| --- | --- |
| Use Case ID | UC-13 |
| Use Case Name | Log water |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member records each glass of water they drink. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member clicks "+1 glass" on the Dashboard or Nutrition page. | 2. System adds one glass (250 ml) to today's total and updates the water progress against the daily target. |
| **Alt.** | **Actor Action** | **System Response** |
| 1.a | Member clicks "−1 glass". | System removes one glass, never going below 0. |

#### UC-14 Plan meals and generate grocery list

| Field | Description |
| --- | --- |
| Use Case ID | UC-14 |
| Use Case Name | Plan meals and generate grocery list |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | Medium |
| Basic Flow | The Member plans dishes for upcoming days and gets a combined grocery list. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Meal Planner". | 2. System shows a 7-day grid with meal slots and the planned calories per day. |
| 3 | Member adds catalogue dishes to meal slots. | 4. System saves the plan and shows each day's planned calories against the target. |
| 5 | Member clicks "Grocery list". | 6. System combines the ingredients of all planned dishes for the selected days into one list with quantities, which the Member can tick off. |
| **Alt.** | **Actor Action** | **System Response** |
| 3.a | Member clicks "Log this meal" on a planned meal. | System creates food log entries for it (as in UC-12) for today. |

### 4.5 Health and Progress

Lets the Member record sleep, activity, and body changes, and track goals over time.

#### UC-15 Log sleep

| Field | Description |
| --- | --- |
| Use Case ID | UC-15 |
| Use Case Name | Log sleep |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member records when they slept and woke up, and sees their sleep trend. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Sleep" and clicks "Log sleep". | 2. System shows a form with bedtime, wake-up time, and sleep quality (1–5 stars). |
| 3 | Member fills in the form and clicks "Save". | 4. System calculates the duration, saves the entry for that night, and shows last night's hours, the 7-day average, a 7-day bar chart, and the comparison with the recommended 7–9 hours. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If wake-up time is not after bedtime (allowing for crossing midnight), or the duration is more than 16 hours, the system shows an error. |
| 4.b | — | If an entry already exists for that night, the system asks whether to replace it. |

#### UC-16 Log and view activity

| Field | Description |
| --- | --- |
| Use Case ID | UC-16 |
| Use Case Name | Log and view activity |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | High |
| Basic Flow | The Member records daily steps, active minutes, and distance, and sees their activity trend. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Activity" and clicks "Log activity". | 2. System shows a form for date, steps, active minutes, and distance (km). |
| 3 | Member fills in the form and clicks "Save". | 4. System saves the values, estimates calories burned from steps and body weight, and shows today's progress against the step target and a 7-day and 30-day trend chart. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If values are negative or unrealistic (more than 100,000 steps or 1,440 active minutes per day), the system shows an error. |
| 4.b | — | If the date already has an entry, the system updates it instead of creating a second one. |

#### UC-17 Record body measurements

| Field | Description |
| --- | --- |
| Use Case ID | UC-17 |
| Use Case Name | Record body measurements |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | Medium |
| Basic Flow | The Member records weight and body measurements and sees the change over time. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Progress" and clicks "Add measurement". | 2. System shows a form for date, weight (kg), and optional body fat (%), waist, chest, hips, arms, and thighs (cm). |
| 3 | Member fills in the form and clicks "Save". | 4. System saves the entry, updates the Member's current weight, recalculates BMI, and shows a weight trend chart and the change since the first entry. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If weight is outside 20–400 kg or a value is negative, the system shows an error. |

#### UC-18 Upload progress photo

| Field | Description |
| --- | --- |
| Use Case ID | UC-18 |
| Use Case Name | Upload progress photo |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | Low |
| Basic Flow | The Member uploads a private progress photo and compares it with an earlier one. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Progress Photos", clicks "Upload", selects an image, and chooses a pose (front, side, back). | 2. System checks the file type (JPG or PNG) and size (max 5 MB), stores it privately, and adds it to the photo timeline with the date. |
| 3 | Member selects two photos and clicks "Compare". | 4. System displays them side by side with their dates. |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If the file type or size is not allowed, the system shows "Only JPG or PNG images up to 5 MB are allowed". |
| 4.a | Member deletes a photo. | System asks for confirmation and permanently deletes the file. |

#### UC-19 Set and track goal

| Field | Description |
| --- | --- |
| Use Case ID | UC-19 |
| Use Case Name | Set and track goal |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | Medium |
| Basic Flow | The Member sets a measurable goal with a target date and follows its progress. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Progress" and clicks "New goal". | 2. System shows a form with goal type (target weight, weekly workouts, daily steps, sleep hours), target value, and target date. |
| 3 | Member fills in the form and clicks "Save". | 4. System saves the goal and shows its progress as a percentage, calculated from the Member's logged data. |
| 5 | — | 6. When the target is reached, the system marks the goal as Achieved and shows a congratulation message. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the target date is in the past, the system shows an error. |
| 6.a | — | If the target date passes without the target being reached, the system marks the goal as Not achieved. |

### 4.6 Coaching

Connects each Member with their assigned Coach for guidance, workout assignments, weekly check-ins, and messages.

#### UC-20 Submit weekly check-in

| Field | Description |
| --- | --- |
| Use Case ID | UC-20 |
| Use Case Name | Submit weekly check-in |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in and is assigned to a Coach. |
| Priority | Medium |
| Basic Flow | Once a week, the Member reports progress to their Coach. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Coach" and clicks "Weekly check-in". | 2. System shows a form with current weight (kg), how the week felt (1–5), energy level (1–5), and a note (max 1,000 characters), plus an automatic summary of the week's workouts completed, average calories, and average sleep. |
| 3 | Member fills in the form and clicks "Submit". | 4. System saves the check-in with status Awaiting reply, adds it to the Coach's check-in list, and notifies the Coach. |
| **Alt.** | **Actor Action** | **System Response** |
| 1.a | — | If the Member has no Coach, the system shows "You don't have a coach yet" and hides the check-in form. |
| 4.a | — | If the Member already submitted a check-in this week (Monday to Sunday), the system shows it and allows editing until the Coach replies. |

#### UC-21 View coach dashboard

| Field | Description |
| --- | --- |
| Use Case ID | UC-21 |
| Use Case Name | View coach dashboard |
| Actor(s) | Coach |
| Pre-Conditions | The Coach is logged in. |
| Priority | Medium |
| Basic Flow | The Coach sees an overview of their roster and what needs attention. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Coach logs in or clicks "Dashboard". | 2. System displays: number of assigned clients; check-ins awaiting reply; workouts assigned this week with Done, Missed, and Upcoming counts; and a "Needs attention" list of clients with no logged activity in the last 3 days or 2 or more missed workouts this week. |
| 3 | Coach clicks a client or a check-in. | 4. System opens that client's details (UC-22) or the check-in (UC-24). |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If the Coach has no clients, the system shows "No clients assigned yet. Gym Staff will assign clients to you." |

#### UC-22 View client details

| Field | Description |
| --- | --- |
| Use Case ID | UC-22 |
| Use Case Name | View client details |
| Actor(s) | Coach |
| Pre-Conditions | The Coach is logged in and the client is assigned to this Coach. |
| Priority | Medium |
| Basic Flow | The Coach reviews one client's training, nutrition, sleep, and progress. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Coach opens "My Clients". | 2. System lists the Coach's clients with name, last activity date, and this week's workout completion, least active clients first. A search box filters by name. |
| 3 | Coach clicks a client. | 4. System displays the client's profile, goals, recent workout sessions, assigned workouts with status, 7-day nutrition, sleep, and activity summaries, weight trend, and check-in history. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | Coach tries to open a Member who is not assigned to them (for example, by changing the URL). | System refuses access with "You don't have permission to view this client" (HTTP 403). |

#### UC-23 Assign workout to client

| Field | Description |
| --- | --- |
| Use Case ID | UC-23 |
| Use Case Name | Assign workout to client |
| Actor(s) | Coach |
| Pre-Conditions | The Coach is viewing the details of an assigned client (UC-22). |
| Priority | Medium |
| Basic Flow | The Coach schedules a workout for a client on a specific date. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Coach clicks "Assign workout". | 2. System shows a form to select a workout from the catalogue, a date, and an optional note to the client. |
| 3 | Coach fills in the form and clicks "Assign". | 4. System saves the assignment with status Upcoming, adds it to the client's workout plan for that date, and notifies the client. |
| 5 | — | 6. When the client completes the workout (UC-08), the status changes to Done. If the date passes without completion, the system shows it as Missed. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the date is in the past, the system shows an error. |
| 4.b | Coach deletes an Upcoming assignment. | System removes it from the client's plan after confirmation. Done and Missed assignments cannot be deleted. |

#### UC-24 Reply to check-in

| Field | Description |
| --- | --- |
| Use Case ID | UC-24 |
| Use Case Name | Reply to check-in |
| Actor(s) | Coach |
| Pre-Conditions | The Coach is logged in and a client's check-in has status Awaiting reply. |
| Priority | Medium |
| Basic Flow | The Coach reads a client's weekly check-in and replies with feedback. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Coach opens "Check-ins" and selects a check-in. | 2. System displays the check-in answers, the automatic week summary, and the client's previous check-in for comparison. |
| 3 | Coach writes a reply (max 2,000 characters) and clicks "Send reply". | 4. System saves the reply, changes the status to Replied, and notifies the client, who sees the reply on their Coach page. |
| **Alt.** | **Actor Action** | **System Response** |
| 3.a | Coach submits an empty reply. | System shows "Reply cannot be empty". |

#### UC-25 Send message

| Field | Description |
| --- | --- |
| Use Case ID | UC-25 |
| Use Case Name | Send message |
| Actor(s) | Member, Coach |
| Pre-Conditions | The user is logged in, and the Member is assigned to the Coach. |
| Priority | Low |
| Basic Flow | A Member and their Coach exchange text messages in one conversation thread. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | User opens "Messages" (Coach selects a client first). | 2. System displays the conversation history, newest at the bottom, and marks received messages as read. |
| 3 | User types a message (max 1,000 characters) and clicks "Send". | 4. System saves the message and delivers it to the other person in real time, or on their next page load if they are offline, with an unread badge on "Messages". |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the coach-client assignment has ended, the conversation becomes read-only and the system shows "You can no longer send messages in this conversation". |

### 4.7 AI Assistant

Answers health and fitness questions using the user's own data, limited by their role.

#### UC-26 Ask AI Assistant

| Field | Description |
| --- | --- |
| Use Case ID | UC-26 |
| Use Case Name | Ask AI Assistant |
| Actor(s) | Member, Coach |
| Pre-Conditions | The user is logged in and has not reached the daily AI message limit. |
| Priority | Low (implemented in the final phase, after all High and Medium use cases) |
| Basic Flow | The user asks a question in a chat and receives an answer based on their permitted data. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | User opens "AI Assistant". | 2. System shows previous conversations, a greeting based on today's data (calculated without calling the AI provider), and 3 suggested questions. |
| 3 | User types a question (max 500 characters) or clicks a suggestion, and clicks "Send". | 4. System collects only the data the user is allowed to see (Member: own data for the last 30 days; Coach: summary data of assigned clients), sends it with the question to the AI provider, and displays the answer with a disclaimer: "This is general guidance, not medical advice." |
| 5 | — | 6. System saves the question and answer in the conversation history and shows 3 follow-up suggestions. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the AI provider does not respond within 20 seconds or returns an error, the system shows "The assistant is unavailable right now. Please try again later." The message does not count towards the daily limit. |
| 4.b | — | If the daily limit is reached, the system shows "You have used today's AI messages. The limit resets at midnight." |
| 4.c | User asks about another user's data. | The AI receives no such data and replies that it can only use the user's own (or their clients') information. |
| 4.d | User asks a medical question (for example about symptoms or medication). | The assistant gives general information only and advises consulting a doctor. |

### 4.8 Administration

Lets Gym Staff manage users, coach assignments, and the shared catalogue used by all Members.

#### UC-27 Manage members

| Field | Description |
| --- | --- |
| Use Case ID | UC-27 |
| Use Case Name | Manage members |
| Actor(s) | Gym Staff |
| Pre-Conditions | Gym Staff is logged in. |
| Priority | High |
| Basic Flow | Gym Staff search, view, verify, and activate or deactivate Member accounts. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Gym Staff opens "Members". | 2. System lists all Members with name, email, join date, verification status, active status, and assigned Coach, 20 per page, with search by name or email and filters by status and Coach. |
| 3 | Gym Staff selects a Member. | 4. System shows the Member's account details (profile, join date, assigned Coach, last login). Private health logs are not shown. |
| 5 | Gym Staff clicks "Verify", "Deactivate", or "Activate". | 6. System asks for confirmation, updates the account status, and records the action in the audit log. A deactivated Member can no longer log in. |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | If no Member matches the search, the system shows "No members found". |
| 5.a | Gym Staff clicks "Delete account". | System asks for confirmation, then permanently deletes the account and all its data. |

#### UC-28 Manage coaches and assignments

| Field | Description |
| --- | --- |
| Use Case ID | UC-28 |
| Use Case Name | Manage coaches and assignments |
| Actor(s) | Gym Staff |
| Pre-Conditions | Gym Staff is logged in. |
| Priority | Medium |
| Basic Flow | Gym Staff create Coach and Gym Staff accounts and assign Members to Coaches. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Gym Staff opens "Coaches". | 2. System lists all Coaches with name, specialization, number of clients, and status. |
| 3 | Gym Staff clicks "Add staff account", enters name, email, role (Coach or Gym Staff), and specialization (Coach only), and clicks "Create". | 4. System creates the account and emails the new user a link to set their password. |
| 5 | Gym Staff opens a Coach and clicks "Assign member", selects one or more Members, and clicks "Assign". | 6. System assigns the Members to the Coach and notifies the Coach and each Member. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the email already exists, the system shows an error. |
| 6.a | — | If a selected Member already has a Coach, the system asks for confirmation to reassign. The previous assignment is ended and its history kept. |
| 6.b | Gym Staff clicks "Remove" on a client. | System ends the assignment after confirmation. Upcoming assigned workouts from that Coach are cancelled. |
| 6.c | Gym Staff deactivates a Coach who has clients. | System asks Gym Staff to reassign or unassign the clients first. |

#### UC-29 Manage exercise catalogue

| Field | Description |
| --- | --- |
| Use Case ID | UC-29 |
| Use Case Name | Manage exercise catalogue |
| Actor(s) | Gym Staff |
| Pre-Conditions | Gym Staff is logged in. |
| Priority | High |
| Basic Flow | Gym Staff add, edit, and archive exercises shown in the Member's exercise library. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Gym Staff opens "Content › Exercises". | 2. System lists all exercises with name, muscle group, equipment, difficulty, and status, with search and filters. |
| 3 | Gym Staff clicks "Add exercise" and enters name, image, video link (optional), target and secondary muscles, equipment, difficulty, form steps, common mistakes, recommended sets and repetitions per goal, and alternatives, then clicks "Save". | 4. System validates the data, saves the exercise as Active, and makes it visible in the exercise library. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the name already exists or a required field is empty, the system shows an error. |
| 4.b | Gym Staff edits an exercise. | System saves the changes. Past workout sessions keep their recorded sets. |
| 4.c | Gym Staff archives an exercise. | System hides it from the library and from new workouts. It is not deleted, because past sessions refer to it. |

#### UC-30 Manage workouts, programs and dishes

| Field | Description |
| --- | --- |
| Use Case ID | UC-30 |
| Use Case Name | Manage workouts, programs and dishes |
| Actor(s) | Gym Staff |
| Pre-Conditions | Gym Staff is logged in. For workouts, the needed exercises exist (UC-29). |
| Priority | High |
| Basic Flow | Gym Staff create workout templates, multi-week programs, and dishes with nutrition values. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Gym Staff opens "Content › Workouts" and clicks "Add workout". | 2. System shows a form for name, description, difficulty, estimated duration, and an ordered list of exercises with sets, repetitions, and rest time. |
| 3 | Gym Staff fills in the form and clicks "Save". | 4. System saves the workout and makes it available to programs and to Coaches (UC-23). |
| 5 | Gym Staff opens "Programs", clicks "Add program", enters name, goal, duration in weeks, and the workout for each day of the week, and clicks "Save". | 6. System saves the program and makes it available for enrollment (UC-07). |
| 7 | Gym Staff opens "Dishes", clicks "Add dish", enters name, image, serving size, calories, protein, carbs, fat, and ingredients with quantities, and clicks "Save". | 8. System saves the dish and makes it available for food logging and meal planning (UC-12, UC-14). |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If a workout has no exercises, or any number is not positive, the system shows an error. |
| 8.a | — | If the dish's calories differ by more than 10% from 4×protein + 4×carbs + 9×fat, the system shows a warning but allows saving. |
| 8.b | Gym Staff archives a workout, program, or dish. | System hides it from new use. Existing logs and enrollments keep working. |

#### UC-31 Manage community content

| Field | Description |
| --- | --- |
| Use Case ID | UC-31 |
| Use Case Name | Manage community content |
| Actor(s) | Gym Staff |
| Pre-Conditions | Gym Staff is logged in. |
| Priority | Low |
| Basic Flow | Gym Staff create groups and challenges for Members. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Gym Staff opens "Community" and clicks "Add group", enters name, description, and image, and clicks "Save". | 2. System creates the group and lists it for Members. |
| 3 | Gym Staff clicks "Add challenge", enters name, description, metric (total steps, workouts completed, or water glasses), start date, and end date, and clicks "Save". | 4. System creates the challenge and shows it to Members as Upcoming or Active depending on the dates. |
| **Alt.** | **Actor Action** | **System Response** |
| 4.a | — | If the end date is before the start date, the system shows an error. |
| 4.b | Gym Staff deletes a group or challenge. | System asks for confirmation and removes it along with its memberships. |

### 4.9 Community

Motivates Members through groups, challenges, and friendly competition.

#### UC-32 Join group or challenge

| Field | Description |
| --- | --- |
| Use Case ID | UC-32 |
| Use Case Name | Join group or challenge |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in. |
| Priority | Low |
| Basic Flow | The Member joins a group or an active challenge. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens "Community". | 2. System lists groups and Upcoming and Active challenges, with the number of participants. |
| 3 | Member clicks "Join" on a group or challenge. | 4. System adds the Member, and for a challenge starts counting the Member's logged data (UC-08, UC-13, UC-16) towards the challenge metric from the start date. |
| **Alt.** | **Actor Action** | **System Response** |
| 3.a | Member clicks "Leave". | System removes the Member. For a challenge, the Member's score is removed from the leaderboard. |
| 4.a | — | Ended challenges cannot be joined; the button is disabled. |

#### UC-33 View leaderboard

| Field | Description |
| --- | --- |
| Use Case ID | UC-33 |
| Use Case Name | View leaderboard |
| Actor(s) | Member |
| Pre-Conditions | The Member is logged in and has joined the challenge. |
| Priority | Low |
| Basic Flow | The Member sees how they rank in a challenge. |

| # | Actor Action | System Response |
| --- | --- | --- |
| 1 | Member opens a challenge they joined. | 2. System displays the top 10 participants by score (display name and score only) and the Member's own rank and score, calculated when the page is opened. |
| **Alt.** | **Actor Action** | **System Response** |
| 2.a | — | Members who turned off "Show me on leaderboards" in Settings appear as "Anonymous member". |

## 5. Nonfunctional Requirements

### 5.1 Performance Requirements

| ID | Requirement |
| --- | --- |
| PR-01 | Pages shall load and become usable within 3 seconds on a 10 Mbps connection. |
| PR-02 | 95% of API requests, excluding AI Assistant calls, shall respond within 500 ms under normal load. |
| PR-03 | The Member Dashboard (UC-06) shall load all its cards within 2 seconds. |
| PR-04 | The system shall support at least 200 concurrent users without breaking PR-01 and PR-02. |
| PR-05 | AI Assistant answers shall start appearing within 10 seconds; requests are cancelled after 20 seconds (UC-26, 4.a). |
| PR-06 | Search and filter results in the exercise library and member lists shall appear within 1 second. |
| PR-07 | Image uploads up to 5 MB shall complete within 10 seconds on a 10 Mbps connection. |

Rationale: FitSync is used daily for quick logging (a glass of water, one set), so every action must feel instant or users will stop logging.

### 5.2 Safety Requirements

| ID | Requirement |
| --- | --- |
| SR-01 | FitSync is not a medical device. The AI Assistant and all health pages shall show the notice "FitSync gives general fitness guidance, not medical advice. Consult a doctor before starting a new exercise or diet program." |
| SR-02 | The AI Assistant shall not diagnose conditions or recommend medication, and shall advise seeing a doctor for medical questions. |
| SR-03 | The system shall warn the Member when they set a daily calorie target below 1,200 kcal or when a weight goal requires losing more than 1 kg per week. |
| SR-04 | To prevent data loss, the database shall be backed up automatically every 24 hours, and backups shall be kept for 7 days. |
| SR-05 | Permanent deletion of any account, photo, or record shall require a confirmation step. |

### 5.3 Security Requirements

| ID | Requirement |
| --- | --- |
| SEC-01 | Every user shall be authenticated with email and password. Access tokens (JWT) shall expire after 15 minutes and refresh tokens after 7 days. |
| SEC-02 | Passwords shall be at least 8 characters with at least one letter and one number, and shall be stored only as salted hashes (for example bcrypt or ASP.NET Core Identity's hasher), never in plain text. |
| SEC-03 | Authorization shall be enforced by the Web API on every request, based on the user's role, not only by hiding buttons in the interface. |
| SEC-04 | A Member shall access only their own data. A Coach shall access only data of Members currently assigned to them. Gym Staff shall access account and catalogue data, but not Members' private health logs or photos. |
| SEC-05 | After 5 failed login attempts within 15 minutes, the account shall be locked for 15 minutes (UC-02, 2.b). |
| SEC-06 | All traffic shall use HTTPS (TLS 1.2+). |
| SEC-07 | All user input shall be validated on the server to prevent SQL injection, cross-site scripting (XSS), and invalid data. |
| SEC-08 | API keys, database passwords, and other secrets shall be stored in server environment variables, never in source code or the browser. |
| SEC-09 | Progress photos shall be private and served only to their owner and the owner's current Coach. |
| SEC-10 | The AI Assistant shall receive only the data the requesting user is authorized to see (SEC-04). |
| SEC-11 | Sensitive administrative actions (deactivate, delete, role change, coach assignment) shall be recorded in an audit log with who, what, and when. |
| SEC-12 | Users shall be able to download all their data (UC-05) and Gym Staff shall be able to delete an account on request (UC-27). |
| SEC-13 | The API shall limit each client to 100 requests per minute and return HTTP 429 when the limit is exceeded. |

### 5.4 Software Quality Attributes

| ID | Attribute | Requirement |
| --- | --- | --- |
| QA-01 | Usability | A new Member shall be able to register and log their first meal within 5 minutes without help. Logging water shall take one click. |
| QA-02 | Availability | The system shall be available 99% of the time per month, excluding announced maintenance. |
| QA-03 | Reliability | No saved user data shall be lost on a server restart. |
| QA-04 | Maintainability | Code shall follow a layered structure (controllers, services, data access) and a consistent style checked by linters (ESLint for TypeScript, .NET analyzers for C#). |
| QA-05 | Testability | Business logic in the Web API shall have automated unit tests covering at least 60% of the service layer. |
| QA-06 | Portability | The whole system shall start on any machine with Docker using a single `docker compose up` command. |
| QA-07 | Accessibility | The interface shall follow WCAG 2.1 level AA basics: sufficient colour contrast, keyboard navigation, and labels on all form fields. |
| QA-08 | Scalability | The Web API shall be stateless so that more instances can be added behind a load balancer in a future release without code changes. |

Where attributes conflict, usability for Members and security of personal data take priority over other attributes.

### 5.5 Business Rules

| ID | Rule |
| --- | --- |
| BR-01 | Only Members can self-register. Coach and Gym Staff accounts are created by Gym Staff. |
| BR-02 | A Member has at most one active Coach at a time. A Coach can have many Members. |
| BR-03 | Only the assigned Coach can assign workouts to, reply to check-ins of, and message a Member. |
| BR-04 | A Member can submit one weekly check-in per calendar week (Monday to Sunday). |
| BR-05 | An assigned workout is Upcoming until completed (Done) or until its date passes (Missed). Done and Missed are final. |
| BR-06 | Only Gym Staff can create, edit, or archive catalogue content (exercises, workouts, programs, dishes, groups, challenges). |
| BR-07 | Catalogue items used in past logs are archived, not deleted. |
| BR-08 | Each Member can send at most 20 AI Assistant messages per day, and each Coach at most 50. Limits reset at midnight (Asia/Karachi time). |
| BR-09 | Gym Staff cannot view Members' private health logs or progress photos. |
| BR-10 | Leaderboards show only display names and scores, and respect the Member's privacy setting. |

## 6. Other Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| OR-01 | Database | All persistent data shall be stored in a single PostgreSQL database with foreign keys enforcing relationships (for example, every food log belongs to an existing Member). |
| OR-02 | Database | All dates and times shall be stored in UTC and displayed in the user's local time zone. |
| OR-03 | Database | Records shall have created and updated timestamps. Catalogue items and accounts shall use an Active/Archived or Active/Inactive status instead of hard deletion where history depends on them. |
| OR-04 | Notifications | The system shall show in-app notifications (a bell icon with an unread count) for: new assigned workout, check-in reply, new check-in (Coach), new client assignment, and new message. Email notifications are limited to account creation and password reset. |
| OR-05 | Date-based statuses | Statuses that depend on the date (assigned workout Missed per BR-05, goal Not achieved per UC-19, challenge Upcoming, Active, or Ended) shall be calculated by the Web API when the data is read. No background job is needed in release 1.0. |
| OR-06 | Units | The system shall use metric units: kilograms, centimetres, kilometres, millilitres, and kilocalories. |
| OR-07 | Internationalization | Release 1.0 shall be in English only. All interface text shall be kept in resource files so other languages (for example Urdu) can be added later without code changes. |
| OR-08 | Legal and privacy | Users shall accept the Terms of Use and Privacy Policy when registering. Personal health data shall not be shared with any third party except the AI provider, as stated in the Privacy Policy, and only in the form described in SEC-10. |
| OR-09 | Data retention | When an account is deleted, all its personal data and photos shall be removed within 30 days, including from backups as they expire. |
| OR-10 | Deployment | The system shall be deployable to a Linux VPS with Docker Compose, using environment variables for all configuration (database connection, AI key, SMTP, JWT secret). |
| OR-11 | Reuse | UI components shall be reused from the shadcn/ui library; no paid templates or copied source code from the reference product shall be used. |

### Appendix A: Glossary

| Term | Meaning |
| --- | --- |
| AI Assistant | The chat feature that answers questions using a large language model and the user's permitted data. |
| API | Application Programming Interface: the set of URLs the Web Client calls to read and change data. |
| BMI | Body Mass Index: weight (kg) divided by height (m) squared. |
| Catalogue | The shared content managed by Gym Staff: exercises, workouts, programs, dishes, groups, and challenges. |
| Check-in | A weekly progress report from a Member to their Coach. |
| Coach | A trainer who guides the Members assigned to them. |
| Gym Staff | The administrator role that manages users and the catalogue. |
| JWT | JSON Web Token: a signed token that proves who the user is and what role they have. |
| LLM | Large Language Model, the AI model behind the AI Assistant. |
| Macros | Macronutrients: protein, carbohydrates, and fat, measured in grams. |
| Member | A person who uses FitSync to track their own health and fitness. |
| MVP | Minimum Viable Product: the smallest version that delivers the core value (all High priority use cases). |
| Program | A multi-week plan that schedules workouts on days of the week. |
| REST | An API style where each URL represents a resource and HTTP methods (GET, POST, PUT, DELETE) act on it. |
| RPE | Rate of Perceived Exertion: how hard a set felt, on a scale of 1 to 10. |
| Set | One round of an exercise, for example 10 repetitions at 40 kg. |
| TLS / HTTPS | Encryption that protects data sent between the browser and the server. |
| Workout | An ordered list of exercises with sets, repetitions, and rest times. |

### Appendix B: Requirements traceability

| Feature | Use cases | Related nonfunctional requirements |
| --- | --- | --- |
| 4.1 User Management | UC-01 to UC-05 | SEC-01, SEC-02, SEC-05, SEC-12, BR-01, OR-08 |
| 4.2 Member Dashboard | UC-06 | PR-03, QA-01 |
| 4.3 Workouts | UC-07 to UC-11 | PR-06, BR-05 |
| 4.4 Nutrition | UC-12 to UC-14 | SR-03, OR-06 |
| 4.5 Health and Progress | UC-15 to UC-19 | SR-03, SEC-09, PR-07, OR-05 |
| 4.6 Coaching | UC-20 to UC-25 | SEC-04, BR-02 to BR-05, OR-04, OR-05 |
| 4.7 AI Assistant | UC-26 | PR-05, SR-01, SR-02, SEC-10, BR-08 |
| 4.8 Administration | UC-27 to UC-31 | SEC-04, SEC-11, BR-06, BR-07, BR-09 |
| 4.9 Community | UC-32, UC-33 | BR-10 |
