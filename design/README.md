# FitSync design screens

Each `.dc.html` file is one screen exported from the design tool: plain HTML with inline CSS. Use them as **visual reference**
and rebuild each one as a Next.js page (App Router, TypeScript, Tailwind). Don't paste the HTML in.

- `member/`: Member screens, plus the landing page and Login/Register/Onboarding. Huzaifa converts these first.
- `staff/`: Gym Staff screens designed so far. Ahtisham is designing the rest.
- `owner/`: only the Owner sidebar so far. Ahtisham is designing the Owner screens.
- `_runtime/` and `assets/`: only for viewing the files (React, the tool's helper and images). They are not part of the app.

## How to view a screen
In this `design` folder run `python -m http.server 8000`, then open for example `http://localhost:8000/member/Member-Dashboard.dc.html`.
If you double-click a file it may show a blank page, because the browser blocks its scripts.

## How to read the file names
`<Role>-<Screen>[-<State>].dc.html`. The file with no suffix is the normal "with data" view. `-Empty`, `-Loading`, `-States`,
`-Errors` and similar files are other states of the **same page**. Build them as conditions inside one page, not as separate routes.
`<sc-if>`, `<sc-for>` and `{{value}}` are the tool's versions of a React condition, a `.map()` and a prop.

## Design tokens
Background `#0E0E10`, sidebar `#0A0A0C`, hover surface `#1F1F23`, border `#2A2A2F`, text `#F5F5F5`, muted text `#B4B4BA`,
accent orange `#FF6B2C` (hover `#FF8A55`), teal `#1FB5A3`. Fonts: Inter (body), Roboto Condensed (headings).

## `member/` (Member)

| File | What it shows | Route |
|---|---|---|
| `FitSync.dc.html` | FitSync — Home (Desktop) | `/ (landing page)` |
| `Auth-Login.dc.html` | Log in — Desktop | `/login` |
| `Auth-Login-States.dc.html` | Log in — States | `/login` |
| `Auth-Register.dc.html` | Create account — Desktop | `/register` |
| `Auth-Register-States.dc.html` | Create account — States | `/register` |
| `Auth-Onboarding.dc.html` | Daily targets — Desktop | `/onboarding` |
| `Auth-Onboarding-States.dc.html` | Daily targets — States | `/onboarding` |
| `Member-Dashboard.dc.html` | Member dashboard — Normal | `/dashboard` |
| `Member-Dashboard-Empty.dc.html` | Member dashboard — New member (empty) | `/dashboard` |
| `Member-Dashboard-States.dc.html` | Dashboard card states | `/dashboard` |
| `Member-Activity.dc.html` | Activity — Normal | `/activity` |
| `Member-Activity-Empty.dc.html` | Activity — New member (empty) | `/activity` |
| `Member-Activity-Dialog.dc.html` | Log activity dialog — states | `/activity` |
| `Member-Workouts.dc.html` | Workouts — My plan | `/workouts` |
| `Member-Workouts-Programs.dc.html` | Workouts — Programs tab | `/workouts` |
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
| `Member-Progress-Body.dc.html` | Progress — Body metrics (with data) | `/progress` |
| `Member-Progress-Body-Waist.dc.html` | Progress — Body metrics, Waist selected | `/progress` |
| `Member-Progress-Body-Empty.dc.html` | Progress — Body metrics (empty) | `/progress` |
| `Member-Progress-Goals.dc.html` | Progress — Goals (with data) | `/progress` |
| `Member-Progress-Goals-Achieved.dc.html` | Progress — Goals, goal achieved moment | `/progress` |
| `Member-Progress-Goals-Empty.dc.html` | Progress — Goals (empty) | `/progress` |
| `Member-Community.dc.html` | Community — Challenges (with data) | `/community` |
| `Member-Community-Empty.dc.html` | Community — Challenges (empty) | `/community` |
| `Member-Community-Challenge.dc.html` | Community — Challenge leaderboard | `/community/challenges/[id]` |
| `Member-Community-Variants.dc.html` | Community — Leaderboard variants | `/community` |
| `Member-Community-Groups.dc.html` | Community — Groups (with data) | `/community` |
| `Member-Community-Groups-Empty.dc.html` | Community — Groups (empty) | `/community` |
| `Member-Coach.dc.html` | Coach — Check-in form (not sent) | `/coach` |
| `Member-Coach-Submitted.dc.html` | Coach — Check-in awaiting reply | `/coach` |
| `Member-Coach-Replied.dc.html` | Coach — Check-in replied | `/coach` |
| `Member-Coach-NoCoach.dc.html` | Coach — No coach yet | `/coach` |
| `Member-Coach-Messages.dc.html` | Coach — Messages | `/coach` |
| `Member-Coach-Messages-States.dc.html` | Coach — Messages states | `/coach` |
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
| `Member-Support-Complaint.dc.html` | Complaint — Machine picker | `/support/new` |
| `Member-Support-Complaint-Errors.dc.html` | Complaint — Errors | `/support/new` |
| `Member-Support-Complaint-Limit.dc.html` | Complaint — Daily limit | `/support/new` |
| `Member-Support-Complaint-Success.dc.html` | Complaint — Thank you | `/support/new` |
| `Member-Support-Feedback.dc.html` | Feedback form | `/support/new` |
| `Member-Support-Feedback-Success.dc.html` | Feedback — Thank you | `/support/new` |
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

## `owner/` (Owner)

| File | What it shows | Route |
|---|---|---|
| `Owner-Sidebar.dc.html` | Staff and Owner sidebars (a copy of `staff/Staff-Sidebars.dc.html`) | Owner layout |

Still to design: `/owner/finance`, `/owner/employees`, `/owner/salaries`, `/owner/fee-plans`.

## Not designed yet (from the SDS screen list)
- Member: Nutrition / Meal planner, Live workout session.
- Auth: Forgot password, Reset password.
- Gym Staff: Coaches, Content, Community, Payments, Tickets, Equipment.

