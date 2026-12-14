# FitSync design screens

Each `.dc.html` file is one screen exported from the design tool: plain HTML with inline CSS. Use them as **visual reference**
and rebuild each one as a Next.js page (App Router, TypeScript, Tailwind). Don't paste the HTML in.

- `member/`: Member screens, plus the landing page and Login/Register/Onboarding. Huzaifa converts these first.
- `staff/`: all Gym Staff screens (Dashboard, Members, plus the `Staff2-` screens: Coaches, Payments, Complaints, Equipment, Content, Community).
- `owner/`: Owner screens (Finance, Employees, Salaries, Fee plans) and the Owner sidebar.
- `_runtime/` and `assets/`: only for viewing the files (React, the tool's helper and images). They are not part of the app.

## How to view a screen
In this `design` folder run `python -m http.server 8000`, then open for example `http://localhost:8000/member/Member-Dashboard.dc.html`.
If you double-click a file it may show a blank page, because the browser blocks its scripts.

## How to read the file names
`<Role>-<Screen>[-<State>].dc.html`. The file with no suffix is the normal "with data" view. `-Empty`, `-Loading`, `-States`,
`-Errors` and similar files are other states of the **same page**. Build them as conditions inside one page, not as separate routes.
The exception is section tabs drawn as links (Workouts, Progress, Coach, Community): each tab is its own route, sharing a
`layout.tsx` for the page heading and tab bar. Tabs drawn as buttons (Settings, Exercise detail) stay inside one page.
`<sc-if>`, `<sc-for>` and `{{value}}` are the tool's versions of a React condition, a `.map()` and a prop.

## Design tokens
The code's source of truth is `fitsync-web/app/globals.css`. Values follow the design files (where this README used to
differ, the files won). Dark is the default theme.

- Surfaces: background `#0E0E10`, sidebar `#0A0A0C`, card gradient `#1A1A1E` → `#141417`, controls `#17171A`,
  hover `#1F1F23` (second level `#26262B`), dialog backdrop `rgba(5,5,7,0.72)`.
- Text: main `#F5F5F5`, card body `#C9C9CE`, muted `#9B9BA1`, placeholder/label `#8E8E95`, disabled `#5C5C63`,
  inactive sidebar item `#B4B4BA`.
- Brand: orange `#FF6B2C` (button hover `#FF8247`, link hover `#FF8A55`), teal `#1FB5A3`.
- Status: warning `#F5A524`, error `#EF4444` (error text `#F87171`).
- Lines: border `#2A2A2F`, strong `#3A3A40`, hover `#4A4A50`. Focus ring: orange.
- Fonts: Inter (body), Roboto Condensed (headings and big numbers, uppercase).
- Radius: 12px controls, 16px inner panels, 24px cards, pills fully rounded.

## `member/` (Member)

| File | What it shows | Route |
|---|---|---|
| `FitSync.dc.html` | FitSync — Home (Desktop) | `/ (landing page)` |
| `Auth-Login.dc.html` | Log in — Desktop | `/login` |
| `Auth-Login-States.dc.html` | Log in — States | `/login` |
| `Auth-Register.dc.html` | Create account — Desktop | `/register` |
| `Auth-Register-States.dc.html` | Create account — States | `/register` |
| `Auth-Onboarding.dc.html` | Daily targets — Desktop | `/onboarding` (folder `app/(auth)/onboarding`: auth layout, no sidebar; needs a logged-in member) |
| `Auth-Onboarding-States.dc.html` | Daily targets — States | `/onboarding` |
| `Member-Dashboard.dc.html` | Member dashboard — Normal | `/dashboard` |
| `Member-Dashboard-Empty.dc.html` | Member dashboard — New member (empty) | `/dashboard` |
| `Member-Dashboard-States.dc.html` | Dashboard card states | `/dashboard` |
| `Member-Activity.dc.html` | Activity — Normal | `/activity` |
| `Member-Activity-Empty.dc.html` | Activity — New member (empty) | `/activity` |
| `Member-Activity-Dialog.dc.html` | Log activity dialog — states | `/activity` |
| `Member-Workouts.dc.html` | Workouts — My plan | `/workouts` |
| `Member-Workouts-Programs.dc.html` | Workouts — Programs tab | `/workouts/programs` |
| `Member-Workouts-Empty.dc.html` | Workouts — No plan yet | `/workouts` |
| `Member-Workouts-States.dc.html` | Workouts — States | `/workouts` |
| `Member-Exercises.dc.html` | Exercise library | `/exercises` |
| `Member-Exercise-Detail.dc.html` | Exercise detail — Barbell bench press | `/exercises/[id]` |
| `Member-Exercises-States.dc.html` | Exercise library — States | `/exercises` |
| `Member-Sleep.dc.html` | Sleep — With data | `/sleep` |
| `Member-Sleep-Empty.dc.html` | Sleep — Starting (empty) | `/sleep` |
| `Member-Progress.dc.html` | Progress — Overview (with data) | `/progress` |
| `Member-Progress-Empty.dc.html` | Progress — Overview (starting, empty) | `/progress` |
| `Member-Progress-Photos.dc.html` | Progress — Photos | `/progress/photos` |
| `Member-Progress-Body.dc.html` | Progress — Body metrics (with data) | `/progress/body` |
| `Member-Progress-Body-Waist.dc.html` | Progress — Body metrics, Waist selected | `/progress/body` |
| `Member-Progress-Body-Empty.dc.html` | Progress — Body metrics (empty) | `/progress/body` |
| `Member-Progress-Goals.dc.html` | Progress — Goals (with data) | `/progress/goals` |
| `Member-Progress-Goals-Achieved.dc.html` | Progress — Goals, goal achieved moment | `/progress/goals` |
| `Member-Progress-Goals-Empty.dc.html` | Progress — Goals (empty) | `/progress/goals` |
| `Member-Community.dc.html` | Community — Challenges (with data) | `/community` |
| `Member-Community-Empty.dc.html` | Community — Challenges (empty) | `/community` |
| `Member-Community-Challenge.dc.html` | Community — Challenge leaderboard | `/community/challenges/[id]` |
| `Member-Community-Variants.dc.html` | Community — Leaderboard variants | `/community/challenges/[id]` |
| `Member-Community-Groups.dc.html` | Community — Groups (with data) | `/community/groups` |
| `Member-Community-Groups-Empty.dc.html` | Community — Groups (empty) | `/community/groups` |
| `Member-Coach.dc.html` | Coach — Check-in form (not sent) | `/my-coach` |
| `Member-Coach-Submitted.dc.html` | Coach — Check-in awaiting reply | `/my-coach` |
| `Member-Coach-Replied.dc.html` | Coach — Check-in replied | `/my-coach` |
| `Member-Coach-NoCoach.dc.html` | Coach — No coach yet | `/my-coach` (and `/my-coach/messages`) |
| `Member-Coach-Messages.dc.html` | Coach — Messages | `/my-coach/messages` |
| `Member-Coach-Messages-States.dc.html` | Coach — Messages states | `/my-coach/messages` |
| `Member-Assistant.dc.html` | AI assistant — New chat | `/assistant` |
| `Member-Assistant-Chat.dc.html` | AI assistant — Conversation | `/assistant` |
| `Member-Assistant-States.dc.html` | AI assistant — States | `/assistant` |
| `Member-Settings.dc.html` | Settings — Profile | `/settings` |
| `Member-Settings-Targets.dc.html` | Settings — Daily targets | `/settings` |
| `Member-Settings-Password.dc.html` | Settings — Password | `/settings` |
| `Member-Settings-Prefs.dc.html` | Settings — Preferences | `/settings` |
| `Member-Settings-Privacy.dc.html` | Settings — Privacy & data | `/settings` |
| `Member-Settings-Roles.dc.html` | Settings — Coach & Staff variants | `/settings` |
| `Member-Membership.dc.html` | Membership — Paid | `/membership` |
| `Member-Membership-Due.dc.html` | Membership — Due | `/membership` |
| `Member-Membership-Overdue.dc.html` | Membership — Overdue | `/membership` |
| `Member-Membership-None.dc.html` | Membership — No membership | `/membership` |
| `Member-Membership-States.dc.html` | Membership — Loading & dashboard cards | `/membership` |
| `Member-Support.dc.html` | Feedback — List | `/support` |
| `Member-Support-Empty.dc.html` | Feedback — List empty | `/support` |
| `Member-Support-Loading.dc.html` | Feedback — List loading | `/support` |
| `Member-Support-Complaint.dc.html` | Complaint — Machine picker | `/support/new/complaint` |
| `Member-Support-Complaint-Errors.dc.html` | Complaint — Errors | `/support/new/complaint` |
| `Member-Support-Complaint-Limit.dc.html` | Complaint — Daily limit | `/support/new/complaint` |
| `Member-Support-Complaint-Success.dc.html` | Complaint — Thank you | `/support/new/complaint` |
| `Member-Support-Feedback.dc.html` | Feedback form | `/support/new/feedback` |
| `Member-Support-Feedback-Success.dc.html` | Feedback — Thank you | `/support/new/feedback` |
| `Member-Support-Detail.dc.html` | Ticket — Resolved | `/support/[id]` |
| `Member-Support-Detail-Reopen.dc.html` | Ticket — Reopen dialog | `/support/[id]` |
| `Member-Support-Detail-Progress.dc.html` | Ticket — In progress | `/support/[id]` |
| `Member-Support-Detail-Open.dc.html` | Ticket — Open | `/support/[id]` |

## `staff/` (Gym Staff)

| File | What it shows | Route |
|---|---|---|
| `Staff-Dashboard.dc.html` | Staff dashboard | `/staff (dashboard)` |
| `Staff-Dashboard-Empty.dc.html` | Staff dashboard — All clear | `/staff (dashboard)` |
| `Staff-Dashboard-Loading.dc.html` | Staff dashboard — Loading | `/staff (dashboard)` |
| `Staff-Sidebars.dc.html` | Staff & Owner sidebars | `shared Staff + Owner sidebar layout` |
| `Staff-Members.dc.html` | Members | `/staff/members` |
| `Staff-Members-Drawer.dc.html` | Members — Drawer | `/staff/members` |
| `Staff-Members-Menu.dc.html` | Members — Row menu | `/staff/members` |
| `Staff-Members-Deactivate.dc.html` | Members — Deactivate dialog | `/staff/members` |
| `Staff-Members-Delete.dc.html` | Members — Delete dialog | `/staff/members` |
| `Staff-Members-Empty.dc.html` | Members — No results | `/staff/members` |
| `Staff-Members-Loading.dc.html` | Members — Loading | `/staff/members` |

## `staff/` (Gym Staff, part 2)

| File | What it shows | Route |
|---|---|---|
| `Staff2-Coaches.dc.html` | Coaches | `/staff/coaches` |
| `Staff2-Coaches-Staff.dc.html` | Gym Staff tab | `/staff/coaches` |
| `Staff2-Coaches-Drawer.dc.html` | Coach drawer | `/staff/coaches` |
| `Staff2-Coaches-Add.dc.html` | Add staff account · email error | `/staff/coaches` |
| `Staff2-Coaches-Assign.dc.html` | Assign members | `/staff/coaches` |
| `Staff2-Coaches-Remove.dc.html` | Remove client | `/staff/coaches` |
| `Staff2-Coaches-Blocked.dc.html` | Deactivate blocked | `/staff/coaches` |
| `Staff2-Coaches-Empty.dc.html` | No coaches | `/staff/coaches` |
| `Staff2-Coaches-Loading.dc.html` | Loading | `/staff/coaches` |
| `Staff2-Payments.dc.html` | Payments · December | `/staff/payments` |
| `Staff2-Payments-Record.dc.html` | Record payment | `/staff/payments` |
| `Staff2-Payments-Record-Error.dc.html` | Record · already paid | `/staff/payments` |
| `Staff2-Payments-Edit.dc.html` | Edit payment · reason error | `/staff/payments` |
| `Staff2-Payments-Void.dc.html` | Void payment | `/staff/payments` |
| `Staff2-Payments-History.dc.html` | Payment history drawer | `/staff/payments/members/[id]` |
| `Staff2-Payments-ChangePlan.dc.html` | Change plan | `/staff/payments` |
| `Staff2-Payments-January.dc.html` | January · fees due | `/staff/payments` |
| `Staff2-Payments-Empty.dc.html` | Filter · no due members | `/staff/payments` |
| `Staff2-Payments-Loading.dc.html` | Loading | `/staff/payments` |
| `Staff2-Tickets.dc.html` | Complaints | `/staff/tickets (+ /staff/tickets/[id])` |
| `Staff2-Tickets-Open.dc.html` | Drawer · Open | `/staff/tickets (+ /staff/tickets/[id])` |
| `Staff2-Tickets-Progress.dc.html` | Drawer · In progress, reply error | `/staff/tickets (+ /staff/tickets/[id])` |
| `Staff2-Tickets-Resolved.dc.html` | Drawer · Resolved | `/staff/tickets (+ /staff/tickets/[id])` |
| `Staff2-Tickets-Empty.dc.html` | No matches | `/staff/tickets (+ /staff/tickets/[id])` |
| `Staff2-Tickets-Loading.dc.html` | Loading | `/staff/tickets (+ /staff/tickets/[id])` |
| `Staff2-Equipment.dc.html` | Equipment | `/staff/equipment` |
| `Staff2-Equipment-Add.dc.html` | Add equipment · name error | `/staff/equipment` |
| `Staff2-Equipment-Archive.dc.html` | Archive confirm | `/staff/equipment` |
| `Staff2-Equipment-Archived.dc.html` | Cardio + archived | `/staff/equipment` |
| `Staff2-Equipment-Empty.dc.html` | No equipment | `/staff/equipment` |
| `Staff2-Equipment-Loading.dc.html` | Loading | `/staff/equipment` |
| `Staff2-Content-Exercises.dc.html` | Exercises | `/staff/content/exercises` |
| `Staff2-Content-Exercise-Form.dc.html` | Add exercise | `/staff/content/exercises` |
| `Staff2-Content-Exercise-Form-Error.dc.html` | Add exercise · duplicate name | `/staff/content/exercises` |
| `Staff2-Content-Exercises-Archive.dc.html` | Archive confirm | `/staff/content/exercises` |
| `Staff2-Content-Exercises-Empty.dc.html` | No results | `/staff/content/exercises` |
| `Staff2-Content-Exercises-Loading.dc.html` | Loading | `/staff/content/exercises` |
| `Staff2-Content-Workouts.dc.html` | Workouts | `/staff/content/workouts` |
| `Staff2-Content-Workout-Form.dc.html` | Add workout | `/staff/content/workouts` |
| `Staff2-Content-Workout-Form-Error.dc.html` | Add workout · no exercises | `/staff/content/workouts` |
| `Staff2-Content-Programs.dc.html` | Programs | `/staff/content/programs` |
| `Staff2-Content-Program-Form.dc.html` | Add program · week grid | `/staff/content/programs` |
| `Staff2-Content-Dishes.dc.html` | Dishes | `/staff/content/dishes` |
| `Staff2-Content-Dish-Form.dc.html` | Add dish · macro warning | `/staff/content/dishes` |
| `Staff2-Community.dc.html` | Challenges | `/staff/community` |
| `Staff2-Community-Add.dc.html` | Add challenge · date error | `/staff/community` |
| `Staff2-Community-Groups.dc.html` | Groups | `/staff/community` |
| `Staff2-Community-Delete.dc.html` | Delete group | `/staff/community` |
| `Staff2-Community-Empty.dc.html` | No groups | `/staff/community` |
| `Staff2-Community-Loading.dc.html` | Loading | `/staff/community` |

## `owner/` (Owner)

| File | What it shows | Route |
|---|---|---|
| `Owner-Finance.dc.html` | Finance · December (so far) | `/owner/finance` |
| `Owner-Finance-November.dc.html` | Past month · November | `/owner/finance` |
| `Owner-Finance-Negative.dc.html` | Negative net · February | `/owner/finance` |
| `Owner-Finance-Empty.dc.html` | New gym · no payments | `/owner/finance` |
| `Owner-Employees.dc.html` | Employees | `/owner/employees` |
| `Owner-Employees-Coaches.dc.html` | Coaches + inactive | `/owner/employees` |
| `Owner-Employees-Add.dc.html` | Add employee · errors | `/owner/employees` |
| `Owner-Employees-Edit.dc.html` | Edit employee | `/owner/employees` |
| `Owner-Employees-Deactivate.dc.html` | Deactivate | `/owner/employees` |
| `Owner-Employees-Empty.dc.html` | No employees | `/owner/employees` |
| `Owner-Employees-Loading.dc.html` | Loading | `/owner/employees` |
| `Owner-Salaries.dc.html` | Salaries · December | `/owner/salaries` |
| `Owner-Salaries-Mark.dc.html` | Mark paid · Usman Ali | `/owner/salaries` |
| `Owner-Salaries-PayAll.dc.html` | Pay all unpaid | `/owner/salaries` |
| `Owner-Salaries-Undo.dc.html` | Undo · reason error | `/owner/salaries` |
| `Owner-Salaries-November.dc.html` | November · all paid | `/owner/salaries` |
| `Owner-Salaries-Loading.dc.html` | Loading | `/owner/salaries` |
| `Owner-FeePlans.dc.html` | Fee plans | `/owner/fee-plans` |
| `Owner-FeePlans-Add.dc.html` | Add plan · errors | `/owner/fee-plans` |
| `Owner-FeePlans-Edit.dc.html` | Edit plan | `/owner/fee-plans` |
| `Owner-FeePlans-Archive.dc.html` | Archive confirm | `/owner/fee-plans` |
| `Owner-FeePlans-Empty.dc.html` | No plans | `/owner/fee-plans` |

The Owner also uses every Gym Staff screen (SDS: the Owner role has all Gym Staff permissions). The Owner sidebar is in `owner/Owner-Sidebar.dc.html`.

## Not designed yet (from the SDS screen list)
- Member: Nutrition / Meal planner, Live workout session.
- Auth: Forgot password, Reset password.
- Coach role screens (`/coach/dashboard`, `/coach/clients`, ...).
