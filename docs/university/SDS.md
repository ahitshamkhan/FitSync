# FitSync Software Design Specification (v1.1)

> Read-only for Claude Code. Figures live in the Word document (docs/FitSync_System_Specification_v1.1.docx). Propose changes in chat.

## 1. Introduction

### 1.1 Purpose

This document describes the software design of **FitSync, release 1.0**, and how it satisfies every requirement in the FitSync Software Requirements Specification (SRS) version 1.0. It covers the whole system: the Next.js Web Client, the ASP.NET Core Web API, the PostgreSQL database, and their connections to the AI provider, email service, and file storage. It is written for the two developers, who implement from it, and for the supervisor, who reviews it. Scaling infrastructure (load balancer, multiple servers, cache, queues, read replicas) is out of scope, as stated in SRS Section 1.3.

### 1.2 Document Conventions

- Diagrams follow **UML 2.5** notation: class, sequence, state, activity, component, and deployment diagrams. The data model uses **crow's-foot ER notation**.
- Requirement references use the SRS identifiers: **UC-xx** for use cases, and **PR**, **SR**, **SEC**, **QA**, **BR**, **OR** for nonfunctional requirements.
- Naming in code and diagrams:
  - C# classes, properties and methods use PascalCase (`WorkoutSession`, `StartedAt`).
  - TypeScript variables and functions use camelCase (`startedAt`); React components use PascalCase (`WorkoutCard`).
  - Database tables use plural snake\_case (`workout_sessions`), and columns use snake\_case (`started_at`).
  - REST endpoints use plural lowercase nouns under `/api` (`GET /api/workout-sessions/{id}`).
- Every table has an `id` primary key (UUID) and `created_at` / `updated_at` timestamps stored in UTC, unless stated otherwise. These columns are not repeated in each table description.
- "Computed" means a value is calculated by the Web API when the data is read and is not stored (SRS OR-05).

## 2. Software Architecture

FitSync uses a **three-tier client-server architecture**: a presentation tier (Next.js Web Client), a logic tier (ASP.NET Core Web API), and a data tier (PostgreSQL). Inside the Web API, code is organized in a **layered architecture** (Controllers → Services → Data Access). All components run as Docker containers on one server behind Nginx.

*[Figure 2.1: FitSync release 1.0 architecture: see the Word document]*

The browser loads pages from the Web Client and sends data requests to the Web API through Nginx. The Web API is the only component that reads or writes the database, file storage, AI provider, and email service (SRS 3.3, SEC-03).

### 2.1 Architectural patterns and why they were chosen

| Pattern | Where | Why |
| --- | --- | --- |
| Three-tier client-server | Whole system | Separates screens, business rules, and data, so the frontend and backend can be built and tested independently by the two team members |
| Layered architecture | Web API | Each layer has one job; controllers stay thin, and business rules live in one place (services) where they can be unit tested (QA-04, QA-05) |
| REST API with JSON | Web Client ↔ Web API | Standard, simple, and documented automatically with Swagger (SRS 3.4) |
| Dependency injection | Web API | Built into ASP.NET Core; services receive their dependencies (DbContext, AI client) through constructors, which makes them replaceable in tests |
| Stateless authentication (JWT) | Web API | No session is kept in server memory, so more API instances can be added later behind a load balancer (QA-08) |
| Role-based and ownership-based authorization | Web API | Roles decide which endpoints a user can call; ownership checks decide which records they can see (SEC-03, SEC-04) |

### 2.2 Components and responsibilities

| Component | Responsibilities |
| --- | --- |
| **Nginx reverse proxy** | Terminates HTTPS (TLS certificate); forwards `/api/*` requests to the Web API and all other requests to the Web Client; redirects HTTP to HTTPS. |
| **Web Client – Pages** | Next.js App Router with route groups: `(auth)` for login, register and password reset; `(member)`, `(coach)` and `(staff)` for each role's screens. A middleware checks that the user is logged in and has the right role before showing a page (this is for user experience only; the API enforces security). |
| **Web Client – UI** | Reusable shadcn/ui components (buttons, cards, dialogs, tables, toasts), the app layout with sidebar and top bar, light and dark themes. |
| **Web Client – Data** | One typed API client that adds the JWT to every request and refreshes it when it expires; TanStack Query hooks for loading, caching on the client, and refreshing data. |
| **Web Client – Forms** | React Hook Form for form state, Zod schemas for client-side validation with field-level error messages (SRS 3.1). |
| **Web API – Controllers** | Receive HTTP requests, check authentication and role with `[Authorize(Roles = "...")]`, validate the request body, call one service method, and return JSON with the right status code. One controller per feature: Auth, Users, Dashboard, Workouts, Exercises, Nutrition, Health, Coaching, Messages, Ai, Admin, Community, Notifications. |
| **Web API – Services** | All business rules (BR-01 to BR-10), ownership checks (a Member's own data, a Coach's assigned clients), calculations (daily totals, workout volume, computed statuses such as Missed), and writing audit log entries. |
| **Web API – Data access** | Entity Framework Core `AppDbContext` with one `DbSet` per table, entity configurations, and migrations that create and update the PostgreSQL schema. |
| **Web API – Integrations** | `IAiService` (sends the question and permitted data summary to the LLM API, enforces the 20-second timeout), `IEmailService` (SMTP), and `IFileStorage` (saves images to the server volume and returns their URLs). Each is an interface, so the implementation can change later without touching services. |
| **Web API – Cross-cutting** | Global error handler (turns exceptions into JSON errors, SRS 3.4), rate limiting (SEC-13), request logging, CORS policy that allows only the Web Client's origin. |
| **PostgreSQL** | Stores all persistent data described in Section 3.5. Backed up daily (SR-04). |

### 2.3 How a request flows through the layers

Example: a Member adds a glass of water (UC-13).

1. The Member clicks "+1 glass". The Web Client sends `POST /api/water-logs/today` with the JWT.
2. Nginx forwards the request to the Web API.
3. ASP.NET Core validates the JWT and confirms the role is Member.
4. `NutritionController.AddWater()` calls `NutritionService.AddGlassAsync(userId)`.
5. The service loads today's `water_logs` row for that user through `AppDbContext`, adds one glass (or creates the row), and saves.
6. The controller returns `200 OK` with the new total, and the Web Client updates the dashboard card.

## 3. Detailed Design

### 3.1 Logical View

The system is designed with an **object-oriented** approach. The logical view has two parts: **domain classes** (the data and its own rules, one class per table) and **service classes** (business logic that works across several domain classes).

#### 3.1.1 Domain class diagram

Figure 3.1 shows the 12 core domain classes. The remaining classes in Section 3.5 (tokens, notifications, AI, community, meal plans, programs) follow the same pattern: each has an `Id` and belongs to a `User` or to the catalogue.

*[Figure 3.1: Domain class diagram (core classes): see the Word document]*

Domain classes keep rules that depend only on their own data. For example, `AssignedWorkout.GetStatus()` returns Done, Missed, or Upcoming (BR-05), and `Dish.NutritionFor(qty)` scales calories and macros by quantity. All IDs are `Guid`; `?` marks a nullable value.

#### 3.1.2 Service classes

Each service is defined by an interface (for example `IWorkoutService`) and registered with dependency injection, so controllers depend on the interface and tests can replace it.

| Service | Main methods | Use cases |
| --- | --- | --- |
| AuthService | RegisterAsync, LoginAsync, RefreshAsync, LogoutAsync, RequestPasswordResetAsync, ResetPasswordAsync | UC-01 to UC-04 |
| UserService | GetProfileAsync, UpdateProfileAsync, ChangePasswordAsync, ExportDataAsync | UC-05 |
| DashboardService | GetMemberDashboardAsync, GetCoachDashboardAsync | UC-06, UC-21 |
| WorkoutService | GetPlanAsync, EnrollInProgramAsync, StartSessionAsync, LogSetAsync, FinishSessionAsync, CancelSessionAsync, AddToTodayAsync | UC-07, UC-08, UC-11 |
| ExerciseService | SearchAsync, GetDetailsAsync | UC-09, UC-10 |
| NutritionService | AddFoodAsync, UpdateFoodAsync, DeleteFoodAsync, AddGlassAsync, RemoveGlassAsync, GetMealPlanAsync, GetGroceryListAsync | UC-12 to UC-14 |
| HealthService | LogSleepAsync, LogActivityAsync, AddMeasurementAsync, UploadPhotoAsync, CreateGoalAsync | UC-15 to UC-19 |
| CoachingService | SubmitCheckInAsync, ReplyToCheckInAsync, GetClientsAsync, GetClientDetailsAsync, AssignWorkoutAsync | UC-20 to UC-24 |
| MessageService | GetConversationAsync, SendAsync | UC-25 |
| AiAssistantService | GetGreetingAsync, AskAsync (builds the permitted data summary, checks the daily limit, calls IAiService) | UC-26 |
| AdminService | ManageMembersAsync, CreateStaffAccountAsync, AssignCoachAsync, catalogue CRUD for exercises, workouts, programs, dishes | UC-27 to UC-30 |
| CommunityService | CreateGroupAsync, CreateChallengeAsync, JoinAsync, LeaveAsync, GetLeaderboardAsync | UC-31 to UC-33 |
| AccessGuard | EnsureOwnerOrCoachAsync(userId, memberId) | Used by all services (SEC-04) |

`AccessGuard` is the single place that answers "may this user see this Member's data?": yes if it is the Member themselves, or their currently assigned Coach. Every service calls it before reading member data, so the rule is never duplicated.

### 3.2 Dynamic View

The dynamic view shows how objects behave at runtime. A sequence diagram shows the most important interaction (login, which every other feature depends on), state diagrams show the two objects whose status changes over time, and an activity diagram shows a flow that passes between two roles. The top-level use case diagram is in SRS Figure 1.

#### 3.2.1 Sequence diagram: Log in

*[Figure 3.2: Sequence diagram, Log in (UC-02): see the Word document]*

The controller never checks the password itself; it only passes the request to `AuthService`. On success the Web Client keeps the access token in memory and the refresh token in an HttpOnly cookie, so JavaScript in the page cannot read it. Every later request carries the access token (SRS 3.4). Steps 11 to 13 implement the lockout rule SEC-05.

#### 3.2.2 State diagrams

*[Figure 3.3: State diagrams, AssignedWorkout and WorkoutSession: see the Word document]*

`AssignedWorkout` has no status column. `GetStatus()` computes it each time it is read: Done if `completedSessionId` is set, Missed if the date has passed, otherwise Upcoming (BR-05, OR-05). `WorkoutSession` stores its status, because it changes through user actions. An InProgress session left for 24 hours is treated as Cancelled the next time it is read.

#### 3.2.3 Activity diagram: weekly check-in

*[Figure 3.4: Activity diagram, weekly check-in: see the Word document]*

If the Member already submitted a check-in this week, the system opens it for editing instead of creating a new one, until the Coach replies (UC-20, 4.a).

### 3.3 Deployment View

All components are deployed on **one Linux VPS** with Docker Compose. Each software component runs in its own container on a private Docker network, and only nginx is exposed to the internet.

*[Figure 3.5: Deployment diagram, release 1.0: see the Word document]*

| Node / container | Image | Deployed component | Exposed | Persistent data |
| --- | --- | --- | --- | --- |
| nginx | nginx:stable | Reverse proxy, TLS certificate (Let's Encrypt) | 80, 443 to the internet | Certificates |
| web | Built from `fitsync-web/Dockerfile` (Node 20) | Next.js Web Client (production build) | 3000, private network only | None |
| api | Built from `fitsync-api/Dockerfile` (.NET 8 runtime) | ASP.NET Core Web API | 8080, private network only | Writes images to the `uploads` volume |
| db | postgres:15 | PostgreSQL database | 5432, private network only | `pgdata` volume |
| User device | — | Web browser | — | None |
| External | — | AI provider API, SMTP server | Outbound HTTPS and TLS from `api` only | — |

**Configuration:** secrets (database password, JWT signing key, AI API key, SMTP password) are stored in a `.env` file on the server that is never committed to Git (SEC-08), and passed to containers as environment variables.

**Deployment steps:** build and push the code to GitHub → on the server, `git pull` → `docker compose build` → `docker compose up -d` → the api container applies EF Core migrations on start-up. A daily `pg_dump` cron job backs up the database and keeps 7 days (SR-04).

**Local development** uses the same `docker-compose.yml` with a development override file, so the team runs the same setup as production (QA-06).

### 3.4 Development View

The code is kept in **one GitHub repository** with two folders: `fitsync-web` (frontend) and `fitsync-api` (backend), plus `docker-compose.yml` and the docs. Dashed arrows show which package uses which.

*[Figure 3.6: Package diagram of the two code bases: see the Word document]*

The rule that keeps the code clean: a package may only use packages below it. Controllers never touch `AppDbContext` directly, and React components never call `fetch` directly; they go through hooks and `lib/api`.

**Git workflow:** `main` always works and is what gets deployed. Each task gets its own branch (for example `feature/uc-12-log-food`), is merged by pull request, and the other team member reviews it.

#### 3.4.1 Work Breakdown Structure (WBS)

Ahtisham Khan owns the backend and DevOps; Muhammad Ali Huzaifa owns the frontend and QA, matching the roles in the project proposal. Each phase ends with a working, demonstrable feature.

| # | Phase / work package | Ahtisham Khan (Backend, DevOps) | Muhammad Ali Huzaifa (Frontend, QA) | Use cases | Weeks |
| --- | --- | --- | --- | --- | --- |
| 1 | Setup | Repository, Docker Compose, PostgreSQL, ASP.NET project skeleton, EF Core, Swagger | Next.js project, shadcn/ui, layout with sidebar and top bar, API client | — | 1 |
| 2 | Authentication | Users table, register, login, JWT and refresh tokens, lockout, role authorization, AccessGuard | Login, register and onboarding pages, route protection middleware, token handling | UC-01 to UC-03 | 2–3 |
| 3 | Catalogue (admin) | Exercises, workouts, programs, dishes: entities, migrations, CRUD endpoints | Gym Staff content pages: lists, forms, archive buttons | UC-29, UC-30 | 4–5 |
| 4 | Member tracking | Food, water, sleep, activity endpoints and daily totals | Nutrition, sleep and activity pages with forms and charts | UC-12, UC-13, UC-15, UC-16 | 6 |
| 5 | Workouts | Workout plan, program enrollment, session and set logging, status rules | Workout plan, exercise library and detail, live session screen with timers | UC-07 to UC-11 | 7–8 |
| 6 | Dashboard and admin | Dashboard summary endpoint, member management endpoints, audit log | Member dashboard, Members admin page | UC-06, UC-27 | 9 |
| 7 | Coaching | Coach assignments, check-ins, assigned workouts, coach dashboard | Coach dashboard, My Clients, client page, check-in pages | UC-20 to UC-24, UC-28 | 10–11 |
| 8 | Remaining Medium features | Reset password (SMTP), settings, measurements, goals, meal plan | Same screens | UC-04, UC-05, UC-14, UC-17, UC-19 | 12 |
| 9 | AI Assistant (final phase) | AiAssistantService, permitted data summary, daily limit, LLM integration | Chat screen, suggestions, disclaimers | UC-26 | 13 |
| 10 | Low priority, if time allows | Photos (file storage), messages, community | Same screens | UC-18, UC-25, UC-31 to UC-33 | 13 |
| 11 | Testing and deployment | Unit tests for services, VPS setup, nginx and TLS, backups | Manual test cases per use case, bug reports, user manual | All | 14 |

Weeks assume a 14-week semester; adjust the numbers to your actual calendar. Both members review each other's pull requests, so each person learns the other half of the stack.

### 3.5 Data Model

The database has **35 tables in 6 areas**. All of them hang off `users`, except the catalogue, which Gym Staff manage and every Member reads. Figure 3.7 shows the areas and how they connect; the tables below list every column. The full crow's-foot ERD will be generated from the EF Core model once the entities are coded.

*[Figure 3.7: FitSync data model overview, 35 tables in 6 areas: see the Word document]*

**Key relationships:**

- One user has many logs, sessions, goals, check-ins, notifications and AI conversations (1 : N, foreign key `user_id` or `member_id`).
- Coach and Member are both rows in `users`. `coach_assignments` links them (`coach_id` and `member_id` both reference `users`). An open assignment has `ended_at = NULL`, and only one open assignment per Member is allowed (BR-02).
- Catalogue tables are referenced by member data: `session_sets.exercise_id`, `assigned_workouts.workout_id`, `food_logs.dish_id`, and so on. Catalogue rows are archived, never deleted, so history keeps working (BR-07).
- Many-to-many links use join tables: `workout_exercises` (workouts ↔ exercises), `exercise_alternatives` (exercises ↔ exercises), `group_members`, `challenge_participants`.

In the tables below, **PK** = primary key, **FK** = foreign key, **UQ** = unique. Every table also has `id` (UUID, PK), `created_at` and `updated_at`, which are not repeated.

#### Account and security

| Table | Columns | Notes |
| --- | --- | --- |
| users | full\_name, email (UQ), password\_hash, role (Member / Coach / GymStaff), date\_of\_birth, gender, height\_cm, current\_weight\_kg, profile\_picture\_url, specialization (Coach only), calorie\_target, water\_target\_glasses, step\_target, theme, show\_on\_leaderboard, is\_active, is\_verified, failed\_login\_count, lockout\_end, last\_login\_at | One table for all roles (SRS 2.3). Lockout fields implement SEC-05 |
| refresh\_tokens | user\_id (FK users), token\_hash, expires\_at, revoked\_at | 7-day refresh tokens (SEC-01); revoked on logout (UC-03) |
| password\_reset\_tokens | user\_id (FK users), token\_hash, expires\_at, used\_at | 30-minute single-use links (UC-04) |
| notifications | user\_id (FK users), type, text, link, is\_read | In-app bell (OR-04) |
| audit\_logs | actor\_id (FK users), action, target\_type, target\_id, details (JSON) | SEC-11 |

#### Health and nutrition logs

| Table | Columns | Notes |
| --- | --- | --- |
| food\_logs | member\_id (FK users), meal (Breakfast / Lunch / Dinner / Snack), dish\_id (FK dishes, nullable), custom\_name, quantity, calories, protein\_g, carbs\_g, fat\_g, eaten\_at | Nutrition values are copied at logging time so later dish edits don't change history (UC-12) |
| water\_logs | member\_id (FK users), date, glasses | UQ (member\_id, date) (UC-13) |
| meal\_plan\_items | member\_id (FK users), date, meal, dish\_id (FK dishes), servings | UC-14; grocery list is computed from dish\_ingredients |
| sleep\_logs | member\_id (FK users), night\_date, bedtime, wake\_time, duration\_min, quality (1–5) | UQ (member\_id, night\_date) (UC-15) |
| activity\_logs | member\_id (FK users), date, steps, active\_minutes, distance\_km, calories\_burned | UQ (member\_id, date) (UC-16) |
| body\_measurements | member\_id (FK users), date, weight\_kg, body\_fat\_pct, waist\_cm, chest\_cm, hips\_cm, arms\_cm, thighs\_cm | Updates users.current\_weight\_kg (UC-17) |
| progress\_photos | member\_id (FK users), date, pose (Front / Side / Back), file\_url | Private files (UC-18, SEC-09) |
| goals | member\_id (FK users), type, target\_value, target\_date, achieved\_at | Status (Active / Achieved / Not achieved) is computed (UC-19) |

#### Training

| Table | Columns | Notes |
| --- | --- | --- |
| workout\_sessions | member\_id (FK users), workout\_id (FK workouts, nullable), assigned\_workout\_id (FK assigned\_workouts, nullable), status (InProgress / Completed / Cancelled), started\_at, finished\_at, duration\_sec, total\_volume\_kg, calories\_burned | UC-08; InProgress sessions can be resumed for 24 hours |
| session\_sets | session\_id (FK workout\_sessions), exercise\_id (FK exercises), set\_number, weight\_kg, reps, rpe (1–10), is\_done, is\_skipped | One row per set |
| assigned\_workouts | member\_id (FK users), coach\_id (FK users), workout\_id (FK workouts), date, note, completed\_session\_id (FK workout\_sessions, nullable) | Status computed: Done if completed\_session\_id set, Missed if date passed, else Upcoming (BR-05) |
| program\_enrollments | member\_id (FK users), program\_id (FK programs), start\_date, ended\_at | One open enrollment per Member (UC-07) |
| planned\_exercises | member\_id (FK users), date, exercise\_id (FK exercises), sort\_order | Exercises added to today's workout (UC-11) |

#### Catalogue

| Table | Columns | Notes |
| --- | --- | --- |
| exercises | name (UQ), image\_url, video\_url, primary\_muscle, secondary\_muscles, equipment, difficulty, form\_steps, common\_mistakes, recommended\_sets (JSON: per goal), status (Active / Archived) | UC-29 |
| exercise\_alternatives | exercise\_id (FK exercises), alternative\_id (FK exercises) | Composite PK |
| workouts | name, description, difficulty, estimated\_minutes, status | UC-30 |
| workout\_exercises | workout\_id (FK workouts), exercise\_id (FK exercises), sort\_order, sets, reps, rest\_seconds | Ordered list |
| programs | name, goal, duration\_weeks, status | UC-30 |
| program\_days | program\_id (FK programs), day\_of\_week (0–6), workout\_id (FK workouts) | UQ (program\_id, day\_of\_week) |
| dishes | name, image\_url, serving\_size\_g, calories, protein\_g, carbs\_g, fat\_g, status | UC-30 |
| dish\_ingredients | dish\_id (FK dishes), name, quantity, unit | Used for the grocery list |

#### Coaching

| Table | Columns | Notes |
| --- | --- | --- |
| coach\_assignments | coach\_id (FK users), member\_id (FK users), started\_at, ended\_at | One open assignment per Member (BR-02) |
| check\_ins | member\_id (FK users), coach\_id (FK users), week\_start, weight\_kg, feeling (1–5), energy (1–5), note, coach\_reply, replied\_at | UQ (member\_id, week\_start) (BR-04); status computed from replied\_at |
| messages | sender\_id (FK users), receiver\_id (FK users), text, read\_at | UC-25 |

#### Community and AI

| Table | Columns | Notes |
| --- | --- | --- |
| ai\_conversations | user\_id (FK users), title | UC-26 |
| ai\_messages | conversation\_id (FK ai\_conversations), role (User / Assistant), content, counts\_toward\_limit | Daily limit (BR-08) is counted from this table |
| community\_groups | name, description, image\_url | UC-31 |
| group\_members | group\_id (FK community\_groups), member\_id (FK users), joined\_at | Composite PK |
| challenges | name, description, metric (Steps / Workouts / WaterGlasses), start\_date, end\_date | Status computed from dates (OR-05) |
| challenge\_participants | challenge\_id (FK challenges), member\_id (FK users), joined\_at | Composite PK; score computed from logs (UC-33) |

### 3.6 User Interface Design

All screens share one layout: a top bar, a role-specific sidebar (SRS 3.1), and a content area built from shadcn/ui cards, tables, forms, and dialogs. On mobile the sidebar collapses into a menu button. Figure 3.8 shows the two most-used Member screens; the others follow the same layout and are listed below.

*[Figure 3.8: Wireframes, Member Dashboard (UC-06) and Live Workout (UC-08). Values are sample data.: see the Word document]*

**Design decisions shown above:** the most frequent action on the dashboard (adding water) is one click; every card links to its detail page; the live workout shows the previous performance next to each set so the Member knows what to beat; the primary action (Finish workout) is the only filled button.

#### 3.6.1 Screen list

| Role | Screen | Route | Main components | Use cases |
| --- | --- | --- | --- | --- |
| All | Log in, Register, Forgot / Reset password | `/login`, `/register`, `/forgot-password`, `/reset-password` | Form, error messages | UC-01 to UC-04 |
| All | Settings | `/settings` | Tabs: profile, targets, password, preferences, data export | UC-05 |
| Member | Dashboard | `/dashboard` | Stat cards, next workout card, 7-day chart | UC-06 |
| Member | Workout plan | `/workouts` | Today card, 7-day schedule, recent sessions table, program picker | UC-07 |
| Member | Live workout | `/workouts/session/[id]` | Set table, timers, up-next list | UC-08 |
| Member | Exercise library / detail | `/exercises`, `/exercises/[id]` | Search, filters, cards; detail tabs | UC-09 to UC-11 |
| Member | Nutrition / Meal planner | `/nutrition`, `/nutrition/planner` | Meal sections, add-food dialog, macro chart, water counter; 7-day grid, grocery list | UC-12 to UC-14 |
| Member | Sleep, Activity | `/sleep`, `/activity` | Log form dialog, trend charts | UC-15, UC-16 |
| Member | Progress, Photos | `/progress`, `/progress/photos` | Measurement form, weight chart, goals list; photo timeline, compare view | UC-17 to UC-19 |
| Member | Coach | `/coach` | Check-in form and history, messages | UC-20, UC-25 |
| Member, Coach | AI Assistant | `/assistant` | Chat thread, suggestions, disclaimer | UC-26 |
| Member | Community | `/community`, `/community/challenges/[id]` | Group and challenge cards, leaderboard table | UC-32, UC-33 |
| Coach | Dashboard | `/coach/dashboard` | Roster stats, needs-attention list, check-ins awaiting reply | UC-21 |
| Coach | My clients / Client page | `/coach/clients`, `/coach/clients/[id]` | Client table; client summary tabs, assign workout dialog | UC-22, UC-23 |
| Coach | Check-ins, Messages | `/coach/check-ins`, `/coach/messages` | Check-in list and reply form; conversation list | UC-24, UC-25 |
| Gym Staff | Members | `/staff/members` | Data table with search and filters, member drawer | UC-27 |
| Gym Staff | Coaches | `/staff/coaches` | Coach table, add staff dialog, assign members dialog | UC-28 |
| Gym Staff | Content | `/staff/content/exercises`, `/workouts`, `/programs`, `/dishes` | Data tables, create/edit forms, archive action | UC-29, UC-30 |
| Gym Staff | Community | `/staff/community` | Group and challenge forms | UC-31 |

### 3.7 Formats for Reports generated by System

FitSync generates three reports. None needs printing; they are shown on screen or downloaded as a file.

#### 3.7.1 Weekly Summary (shown in the check-in, UC-20 and UC-24)

Generated automatically when a Member opens the weekly check-in, and shown to the Coach next to the Member's answers. Period: Monday to Sunday of the current week.

| Field | Source | Example |
| --- | --- | --- |
| Member name, week | users, week\_start | Ali Raza, 30 Nov – 6 Dec 2026 |
| Workouts completed / assigned | workout\_sessions, assigned\_workouts | 3 / 4 (1 missed) |
| Total training volume | session\_sets (weight × reps) | 12,450 kg |
| Average daily calories vs target | food\_logs, users.calorie\_target | 2,050 / 2,200 kcal |
| Average protein | food\_logs | 118 g |
| Average water | water\_logs | 6.4 / 8 glasses |
| Average sleep | sleep\_logs | 6 h 50 min |
| Average daily steps | activity\_logs | 7,820 |
| Weight change this week | body\_measurements or check-in weight | −0.4 kg |

#### 3.7.2 Coach Roster Report (Coach dashboard, UC-21)

One row per assigned client, least active first, for the current week. Can be downloaded as CSV.

| Column | Meaning |
| --- | --- |
| Client | Member's full name |
| Last activity | Date of the most recent log of any kind |
| Workouts done / assigned | This week's assigned workouts with status Done, out of all assigned |
| Missed | Count of Missed assigned workouts this week |
| Avg calories vs target | Percentage of target, for example 93% |
| Check-in | Awaiting reply, Replied, or Not submitted |
| Needs attention | Yes if no activity for 3 days or 2+ missed workouts (UC-21) |

#### 3.7.3 Personal Data Export (UC-05)

Downloaded as `fitsync-export-<date>.json`. It contains everything stored about the Member, so they can keep or move their data (SEC-12). Structure:

```
{
  "exportedAt": "2026-12-05T10:00:00Z",
  "profile": { "fullName": "...", "email": "...", "heightCm": 175, "targets": { "calories": 2200, "waterGlasses": 8, "steps": 10000 } },
  "workoutSessions": [ { "startedAt": "...", "durationSec": 2700, "sets": [ { "exercise": "Bench Press", "weightKg": 42.5, "reps": 10, "rpe": 7 } ] } ],
  "foodLogs": [], "waterLogs": [], "sleepLogs": [], "activityLogs": [],
  "bodyMeasurements": [], "goals": [], "checkIns": [], "messages": [], "aiConversations": []
}
```

Progress photos are not embedded; the export lists their file names and dates, and the Member downloads them from the Photos page.
