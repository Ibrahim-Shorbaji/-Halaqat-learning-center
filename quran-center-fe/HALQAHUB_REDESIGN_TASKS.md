# HalqaHub — redesign plan

Rebuilding the console to match `HalqaHub Console.dc.html` (Claude Design project
*Quran center UI mockups*), and adding the features that design implies.

`✅ done` · `🟡 started, not finished` · `⬜ not started` · `⛔ blocked on a decision`

---

## Where we are

**36 done · 1 started · 11 not started · 4 blocked** — 52 tasks total.

Three features are queued beyond the redesign: **messaging** (designed, all three roles, admin a party to every thread), **Arabic + RTL localization** (designed, retrofits every built screen), and a **chatbot** whose scope is still open.

**Groups 1 and 2 are finished.** Every staff screen, every create form and the sheikhs page are on
the new design system. **The student side is built too** — portal home, My progress, My homework and
My attendance — and **Ant Design is uninstalled** (F19).

## Delivery plan

**Everything buildable without the backend is now done.** The frontend can't move further until
endpoints land — each phase below unblocks the work beside it.

| Phase | You (backend) | Me (frontend) |
|---|---|---|
| ~~**1 · Fill in the numbers**~~ ✅ | ~~B6 · B3 · B4~~ | all consumed — no staff screen shows a placeholder `—` any more |
| **2 · Real dashboards** ← next | B11a · B11b · B10 | move the dashboard off client-side derivation; build the review queue |
| ~~**3 · Sheikh scoping**~~ ✅ | ~~B12~~ | F15 / F16 needed no FE change — the endpoints now scope themselves |
| ~~**4 · Student portal**~~ ✅ | B11c / B9s not needed · B13 decision still open | F11a–d ✅ · F19 ✅ · F18 waits on B13 |

Phase 1 is finished. Phase 2 is next: the dashboard still derives today's circles in the browser and
its review queue is an empty state.

---

## What I built client-side that belongs on the server

These work today but are the wrong shape. Each disappears when its endpoint lands.

| Where | What it does now | Replaced by |
|---|---|---|
| Dashboard · Today's circles | fetches every halqa, filters by today's slot, sorts by start time | B11a / B11b |
| Student profile · attendance tab | pulls the full history, slices the last 12 | B9 with a `limit` |
| ~~Record tasmee + Assign homework~~ | ~~fetched all halqas for the `sheikhId`~~ | **done** — now reads `student.sheikhId` |

---

## Backend contracts

Ordered by how much frontend each unblocks.

### 1. B6 — computed fields on `StudentResponse`

```java
private Double  averageGrade;    // mean tasmee grade, null when none
private Double  attendanceRate;  // % of sessions PRESENT (or PRESENT+LATE — your call)
private String  sheikhName;      // via halqa.sheikh.user.fullName
private Long    sheikhId;        // saves two round-trips in the tasmee + homework modals
```

Used by: students list, student profile hero, halqa detail roster, attendance roster.

### 2. B3 — read a roll back

```
GET /attendance/halqa/{halqaId}?date=2026-08-26
→ { halqaId, sessionDate, saved: true,
    present: 12, late: 1, absent: 2, total: 15,
    entries: [ { studentId, status, notes } ] }
```

Attendance is keyed by sheikh + date, so nothing can currently answer "is this circle's roll
done?". Needed to rehydrate the roll editor and to show `Roll saved` on halqa cards and the
dashboard.

### 3. B11a / B11b — dashboard payloads

```
GET /dashboard/admin | /dashboard/sheikh
→ { students, sheikhs, halqas,
    attendanceToday: { percent, rollsSaved, rollsDue },
    tasmeeThisWeek, averageGrade,
    todaysCircles: [ { halqaId, name, startTime, endTime, focus,
                       sheikhName, studentCount, rollSaved } ],
    reviewQueue: [ { homeworkId, studentId, studentName, title, daysWaiting } ] }
```

`todaysCircles` must carry **today's** slot time, not the whole week's schedule — the current
`todaySchedule.schedule` string is the formatted full week. Sheikh version is the same shape,
scoped to circles they teach.

### 4. B10 — pending homework

```
GET /homework/pending-review
→ [ { id, studentId, studentName, title, dueDate, daysWaiting } ]
```

Admin sees the centre, sheikh sees their own circles. `PATCH /homework/{id}/review` already exists.

### 5. B4 + B4b — sheikh profile ✅

```java
// Sheikh entity
private Riwayah ijazah;     // enum: HAFS, WARSH, QALUN, AL_DURI — null when not recorded
private boolean onLeave;    // column defaults to false for existing rows

// SheikhResponse adds
private List<String> halqaNames;
private int          studentCount;
private Double       averageGrade;   // mean grade of the tasmee this sheikh heard
```

`ijazah` on `CreateSheikhRequest`; `ijazah` + `onLeave` on `UpdateSheikhRequest`.

### 6. B12 — scope for sheikhs, and API access by role ✅

Found in testing: the pages were role-protected but the endpoints weren't, so a student's token could
read every student (guardian phones included), every halqa and every sheikh.

- `security/AccessGuard` (`@access`) adds record-level checks used from `@PreAuthorize`:
  `canViewStudent` (admin · the student's sheikh · the student themselves), `canTeachStudent`,
  `canTeachAll` (every student on a roll), `canViewHalqa` (admin · its sheikh), `isSheikhSelf`.
- `GET /students` is staff-only and scoped: a sheikh gets only their circles' students (`getStudentsForUser`).
- `GET /halqas`, `GET /sheikhs` staff-only · `GET /tasmee` admin-only · per-student reads
  (`/students/{id}`, attendance, tasmee, homework) go through `canViewStudent` · per-halqa reads through
  `canViewHalqa` · recording tasmee, homework or a roll requires teaching that student.
- `GlobalExceptionHandler`: bad credentials → 401 "Incorrect username or password.", disabled account → 401,
  `AccessDeniedException` → 403. Both used to fall into the generic 500.
- FE: a sheikh opening another circle's student sees "This student isn't in one of your circles."
- Not yet re-tested in the running app.

### 7. B11c + B9s — student portal

```
GET /dashboard/student
→ { nextCircle: { halqaName, sheikhName, day, startTime, endTime, isToday },
    juzMemorized: [ ... ], attendanceRate, averageGrade, homeworkDue,
    recentTasmee: [ ... ], homework: [ ... ], todaysPortion }

GET /attendance/me?limit=12      // self-scoped, no student id in the URL
```

### 8. Outstanding fixes ✅

All four closed: `focus` on `UpdateHalqaRequest`, duplicate days rejected with a 400, `validateSlot`
out of `.peek()`, and the admin dashboard's `todaySchedule` now carries today's slot time only
(sorted by start time) with the dead branch gone.

---

## Group 0 · Foundation — everything else depends on this

| ID | Task | Status | What's left |
|---|---|---|---|
| B1 | Halqa schedule as day + start/end slots | ✅ | duplicate days rejected · `validateSlot` out of `.peek()` · dashboard `todaySchedule` carries today's slot only |
| B2 | Halqa focus (Hifz / Tajweed) | ✅ | `UpdateHalqaRequest` takes `focus`, so edits stick |
| B5 | Student memorized juz | ✅ | — |
| B14 | `fullName` on `JwtResponse` | ✅ | — |
| F0 | Design system — tokens, primitives, toast, `useForm` | ✅ | AntD gone; the reset rules the screens relied on now live in `index.css` |
| F1 | App shell — sidebar, topbar, page titles | ✅ | nav count badges wired; sheikh counts are scoped by the API (B12) · reload after any roster write (`onRosterChange` in `axiosInstance`) |
| F2 | Routing — student routes, sheikh access to `/students` | ✅ | student routes render real pages; `Placeholder` deleted |
| F3 | Login page | ✅ | — |

*Dropped: B7 (tasmee type + decimal grade) — tasmee stays exactly as it was.*

## Group 1 · Staff console — Admin and Sheikh share these screens

| ID | Task | Status | Notes |
|---|---|---|---|
| B3 | Read a saved roll back, per halqa | ✅ | `GET /attendance/halqa/{id}?date=` → `HalqaRollResponse`, with an `excused` tally beyond the spec |
| B6 | Student `averageGrade`, `attendanceRate`, `sheikhName` | ✅ | `StudentServiceImpl` fills all four from two grouped queries; rate counts PRESENT+LATE, both rounded to 1 dp, `null` when no records |
| B8 | Bulk roll save | ✅ | `POST /attendance` already takes a list and upserts on `(student, date)` — I was wrong that it was one-at-a-time |
| B9 | Student attendance history | ✅ | `GET /attendance/student/{id}` returns newest-first; the FE slices 12 |
| B10 | Homework review queue | 🟡 | `PATCH /homework/{id}/review` exists; the `GET /homework/pending-review` list does not |
| F4 | Dashboard | ✅ | today's circles derived client-side from halqa slots; review queue is an empty state until B10 (user-facing wording, no dev note) · singular/plural counts |
| F5 | Attendance | ✅ | reopening a circle restores the saved roll; any edit clears "Roll saved"; EXCUSED rows load, count and are labelled |
| F6 | Students list | ✅ | a status filter with no matches says "No inactive students." |
| F7 | Student profile | ✅ | hero, tabs, juz map, tasmee, homework, attendance, guardian |
| F8 | Halqas | ✅ | Roll saved / Today / Scheduled, via `useSavedRolls` |
| F9 | Halqa detail | ✅ | circle averages are the mean of server-supplied per-student values |
| F12a | Record tasmee modal | ✅ | structured surah/ayah fields; sheikh defaults to the student's circle · both ayahs required, grade a whole 0–10 (matches the DTO) · saving reloads the profile's average grade |

## Group 2 · Admin only

| ID | Task | Status | Notes |
|---|---|---|---|
| B4 | Sheikh riwayah + on-leave, richer `SheikhResponse` | ✅ | `Riwayah` enum; `averageGrade` is over the tasmee the sheikh heard |
| B11a | Admin dashboard payload | ⬜ | current response covers almost none of the screen |
| B4b | New fields on the create DTOs | ✅ | halqa, student and sheikh |
| F10 | Sheikhs page | ✅ | Halqas column lists circle names; Riwayah, Students and Standing are real · form has an ijazah select and, on edit, Active / On leave |
| F12b | Add student / sheikh / halqa modals | ✅ | all three on the design system; modal pins header/footer and scrolls the body · fixed an infinite re-render (`useForm.reset` was rebuilt every render) that wiped typing in every modal · edit-mode wording corrected |
| F13 | Halqa schedule input | ✅ | sheikh dropdown hides on-leave sheikhs (keeps the one already assigned) · repeatable day rows with add/remove, times to 10 PM · `scheduleText` separator still differs from the design (one line in `HalqaServiceImpl`) |
| F14 | Hide create buttons from sheikhs | ✅ | `canManage` on students and halqas; sheikhs page is admin-only by route |

## Group 3 · Sheikh only

| ID | Task | Status | Notes |
|---|---|---|---|
| B12 | Scope `GET /students` to the sheikh's halqas | ✅ | plus role checks on every read endpoint (see §6) · 401/403 instead of 500 |
| B11b | Sheikh dashboard payload | ⬜ | same shape as B11a, scoped |
| F15 | Scoped nav counts and wording | ✅ | counts come from the now-scoped list endpoints |
| F16 | Scope students / halqas / attendance to own circles | ✅ | lists scoped by the API; another circle's student shows a no-access state |
| F17 | Create buttons hidden | ✅ | covered by F14 |

## Group 4 · Student only

Read-only throughout.

| ID | Task | Status | Notes |
|---|---|---|---|
| B13 | Today's portion | ⛔ | no backend concept exists — needs a decision |
| B11c | Portal payload | ✅ | **not needed** — the portal composes `/auth/my-profile`, `/students/{me}` (stats), `/halqas/{mine}` (schedule) and the per-student lists, all self-scoped by `AccessGuard`. `GET /halqas/{id}` now admits a student for their own circle (`canViewHalqaDetails`); the roster endpoint does not |
| B9s | Own attendance window | ✅ | **not needed** — `GET /attendance/student/{id}` is self-scoped by `canViewStudent` |
| F11a | Portal home | ✅ | stat tiles, My circle (now / today / next from the slots via `nextMeeting`), homework due, recent tasmee · data from `useMyRecord` |
| F11b | My progress | ✅ | read-only `JuzMap`, all tasmee with sheikh, mistakes, notes |
| F11c | My homework | ✅ | To do (soonest due first, overdue in red) and Reviewed |
| F11d | My attendance | ✅ | rate (present or late, same as staff), counts, every session |
| F18 | "Today's portion" topbar pill | ⛔ | blocked on B13 |

## Group 5 · Messaging — over WebSocket

**The design has a full messaging screen** — I said it didn't, and was wrong. It also sets the
participants wider than the "sheikh ↔ student" we agreed. The mockup's own comment:

> student → his sheikh + admin; sheikh → his students + admin; admin → everyone

So the **admin is a party to every thread**, and a student can reach the centre office directly.
Still pairwise — no group chat, no guardians. The data model is unchanged by this; the
authorization rules are not.

### The screen, as designed

Two panes, `308px` list + thread, filling the viewport below the topbar.

- **List:** people search, a count line, rows of avatar + name + gold role label + time +
  last-message preview, a gold dot for unread, active row tinted. Sorted unread-first.
- **Thread:** header with avatar, name, role and a *View record* button when the counterpart is a
  student; bubbles (mine green and right-aligned, theirs white and left-aligned, with the corner
  radius flipping under RTL); composer with Enter-to-send.
- **Three empty states:** no one matches the search, no conversation picked, thread with no messages
  yet ("say salam").
- **Nav:** a `Messages` row for **all three roles**, badged with the unread count.

| ID | Task | Status | Notes |
|---|---|---|---|
| B15 | `Conversation` + `Message` entities and REST history | ⬜ | see contract below |
| B16 | STOMP over WebSocket, authenticated from the JWT | ⬜ | the handshake auth is the part that bites |
| F20 | Chat client — connect, resubscribe, reconnect | ⬜ | adds `@stomp/stompjs`; no SockJS |
| F21 | Conversation list + thread screens | ⬜ | design exists — port it |
| F22 | `Messages` nav entry with an unread badge | ⬜ | all three roles |

### B15 — data and history

A conversation is any two users, so the pair is unique (admin included). Keeping a `Conversation` row
(rather than deriving it) buys `lastMessageAt` for ordering the list and a cheap unread count.

**Decided 9 Dec:** messaging lives **inside `quran-center-be`**, not a separate service — same JWT,
same `User`/`Student`/`Sheikh` entities, one deploy. It gets its own package so it extracts later if
it ever needs to. Two model decisions settled at the same time: `Message` has **no `receiver`**
column (derivable from the conversation; `readAt` is what the unread badge needs) and `Conversation`
has **no `@OneToMany List<Message>`** (threads grow without limit — page via the repository). The
pair is stored **ordered** (`userA.id < userB.id`) under a unique constraint, or the same two people
end up with two threads.

```java
// Conversation — unique on the ordered user pair
User userA;  User userB;      // stored ordered: userA.id < userB.id, unique together
LocalDateTime lastMessageAt; // orders the conversation list

// Message
Conversation conversation;   // @ManyToOne(LAZY) — owning side, no inverse collection
User sender;                 // either side; role comes from the user
String body;                 // @NotBlank, @Size(max = 2000)
LocalDateTime sentAt;        // @CreationTimestamp
LocalDateTime readAt;        // null until the counterpart opens the thread
```

```
GET   /conversations                        → my threads: counterpart name, last message, unreadCount
GET   /conversations/{id}/messages?before=&limit=50   → page backwards through history
POST  /conversations/{id}/messages          → REST send, the fallback when the socket is down
PATCH /conversations/{id}/read              → mark everything up to now as read
```

**Authorization matters more here than anywhere else so far.** A caller may only touch a
conversation they are a party to. Note the existing `/homework/student/{id}`,
`/attendance/student/{id}` and `/tasmee/student/{id}` have **no `@PreAuthorize` at all** — the same
mistake in messaging means students read each other's threads.

### B16 — the socket

`spring-boot-starter-websocket`, STOMP, no SockJS.

- endpoint `/ws`, broker `/topic` + `/user`, app prefix `/app`
- **the trap:** the JWT cannot travel as a header on a browser WebSocket handshake. Send it in the
  STOMP `CONNECT` frame's native headers and validate it in a `ChannelInterceptor`
  (`preSend`, `StompCommand.CONNECT`), setting the `Principal` from it. Without this the socket is
  either unauthenticated or wrongly authenticated as whoever opened the HTTP session.
- client sends to `/app/chat.send`; the server persists, then `convertAndSendToUser(recipient,
  "/queue/messages", payload)` so only the two parties receive it
- decide whether an undelivered message is simply stored for next login (yes, for now) or pushed

## Group 6 · Chatbot — scope not yet decided

⛔ **Parked.** Three different products were on the table and none is chosen, so there is nothing to
build yet. Recorded so the decision isn't lost.

| ID | Task | Status | Notes |
|---|---|---|---|
| B17 | Chatbot endpoint | ⛔ | blocked on scope |
| F23 | Chat surface | ⛔ | blocked on scope |

**The three options, and what each would cost:**

| Option | What it needs | Effort |
|---|---|---|
| Answers about the centre's own data | Claude with tool use over the existing endpoints, scoped to the caller's role so a student can only ask about themselves | Largest |
| Qur'an and tajweed study help | Mostly a system prompt | Small to build |
| Help using the app | A system prompt plus a description of the features | Smallest |

**Whichever is chosen, two things hold:**

- The backend is Java, so it calls Claude through the **Anthropic Java SDK** (`com.anthropic.*`).
  The API key never reaches the browser — the frontend talks to your endpoint, your endpoint talks
  to Claude. Stream the response, or the UI waits on a long pause.
- Model: `claude-opus-5-5` is the sensible default; a help bot could run a cheaper model. Pricing is
  per token, so this is the first feature in the project with a running cost — worth a budget
  decision before building.

**On the study-help option specifically:** answers about tajweed and meaning carry a correctness
burden an attendance app does not. If that route is chosen, scope it to the centre's own curriculum,
cite sources, and have a sheikh review a sample of real answers before students see it.

## Group 7 · Arabic and RTL — the other thing the design grew

The design now carries **full Arabic localization** and I had not noticed. It is a bigger retrofit
than messaging, because it touches every screen already built.

| ID | Task | Status | Notes |
|---|---|---|---|
| B18 | Arabic names for people and circles | ⬜ | see the open question below |
| F24 | i18n scaffolding — string table, `t`, language switch, persistence | ⬜ | ~187 strings in the design |
| F25 | RTL layout pass over every built screen | ⬜ | the real cost |
| F26 | Arabic typography | ⬜ | small |

**What the design does**

- `lang` state defaulting to `en`, with an **EN / العربية** switch on the sign-in panel *and* in the
  app shell; `dir` is set on the root element.
- **IBM Plex Sans Arabic** for all RTL UI text, with **Amiri reserved for ayat only**
  (`[data-ayah]`). That split matters — Amiri is a Qur'anic face, not a UI face.
- Logical CSS throughout: `border-inline-end`, `text-align: start/end`, flipped chat-bubble corners,
  right-aligned inputs under RTL.
- Dates, times and weekdays are translated, not just labels.

**Why F25 is the expensive one.** Eleven screens are already built with physical CSS properties in
places — `margin-left`, `text-align: right`, fixed-side borders. Every one has to become logical
(`margin-inline-start`, `text-align: start`) or it breaks when `dir="rtl"`. The design system helps
— most of it is tokens — but this is a pass over all of it, not a flag to flip.

**⚠️ Open question for B18.** The design translates *names*: `trName()` renders sheikhs and circles
in Arabic. That means either the database stores both forms (`fullName` + `fullNameAr`,
`name` + `nameAr`), or the frontend keeps a lookup table that will drift from the data. Storing both
is the honest answer, and it changes `User`, `Halqa`, and the create forms. Needs your decision
before F24 starts.

## Final

| ID | Task | Status | Notes |
|---|---|---|---|
| F19 | Remove Ant Design | ✅ | `antd` and `@ant-design/icons` uninstalled |

---

## Rules already decided

- Custom CSS design system; **Ant Design goes away** once every page is converted.
- **Not building:** sidebar role switcher, demo login buttons, guardian messaging, certificates.
- Halqa **room dropped**; focus (Hifz / Tajweed) kept, and set only at creation.
- Juz progress is **a list of finished juz numbers** — no khatma or remaining-to-khatma maths.
- **Tasmee is untouched** — structured surah/ayah, integer grade 0–10.
- Centre name is **Al-Hafez Al-Motamiz** (`src/lib/brand.js`).
- Students land on `/portal`; `/dashboard` is staff only.
- Fonts load from Google Fonts.

## Where the new code lives

| Path | What |
|---|---|
| `src/styles/tokens.css` | colours, fonts, radii, the diamond pattern |
| `src/components/ui/` | `Button` `Card` `Pill` `Segmented` `StatTile` `DataTable` `Modal` `Field` `ProgressBar` `Avatar` `EmptyState` `JuzMap` `JuzPicker` `PageHero` |
| `src/lib/useForm.js` | replaces AntD `<Form>` — values, validation, server field errors |
| `src/lib/format.js` | initials, display names, Gregorian + Hijri date line, grade colours |
| `src/lib/brand.js` | app and centre names |
| `src/store/toastStore.jsx` | replaces AntD `message` |
| `src/store/pageMetaStore.jsx` | lets a detail page set the topbar title |
| `src/constants/halqa.js` | focus options and labels |
| `src/constants/halqaSchedule.js` | day and time options, schedule formatting |
