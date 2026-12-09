# HalqaHub — redesign plan

Rebuilding the console to match `HalqaHub Console.dc.html` (Claude Design project
*Quran center UI mockups*), and adding the features that design implies.

`✅ done` · `🟡 started, not finished` · `⬜ not started` · `⛔ blocked on a decision`

---

## Where we are

**20 done · 7 started · 21 not started · 4 blocked** — 52 tasks total.

Three features are queued beyond the redesign: **messaging** (designed, all three roles, admin a party to every thread), **Arabic + RTL localization** (designed, retrofits every built screen), and a **chatbot** whose scope is still open.

**Groups 1 and 2 are finished.** Every staff screen, every create form and the sheikhs page are on
the new design system. **Ant Design is down to a single file** — `StudentPortalPage` — so the
uninstall (F19) is now gated only on the student portal, which needs B11c.

## Delivery plan

**Everything buildable without the backend is now done.** The frontend can't move further until
endpoints land — each phase below unblocks the work beside it.

| Phase | You (backend) | Me (frontend) |
|---|---|---|
| **1 · Fill in the numbers** | ~~B6~~ ✅ · ~~B3~~ ✅ · **B4** | B6 and B3 consumed; F10's columns still wait on B4 |
| **2 · Real dashboards** | B11a · B11b · B10 | move the dashboard off client-side derivation; build the review queue |
| **3 · Sheikh scoping** | B12 | F15 / F16 — scoped counts and lists |
| **4 · Student portal** | B11c · B9s · B13 decision | F11a–d · F18 · **F19 remove Ant Design** |

Phase 1 matters most: five finished screens show `—` where real numbers belong.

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

### 5. B4 + B4b — sheikh profile

```java
// Sheikh entity
private String  ijazah;     // Hafs 'an 'Asim, Warsh 'an Nafi', Qalun 'an Nafi', Al-Duri 'an Abi 'Amr
private boolean onLeave;

// SheikhResponse adds
private List<String> halqaNames;
private Integer      studentCount;
private Double       averageGrade;
```

Plus `ijazah` on `CreateSheikhRequest` / `UpdateSheikhRequest`. Needed for F10.

### 6. B12 — scope for sheikhs

`GET /students` and `GET /halqas` currently return everything regardless of role. A `SHEIKH` caller
should see only students and circles from the halqas they teach.

### 7. B11c + B9s — student portal

```
GET /dashboard/student
→ { nextCircle: { halqaName, sheikhName, day, startTime, endTime, isToday },
    juzMemorized: [ ... ], attendanceRate, averageGrade, homeworkDue,
    recentTasmee: [ ... ], homework: [ ... ], todaysPortion }

GET /attendance/me?limit=12      // self-scoped, no student id in the URL
```

### 8. Outstanding fixes

- `UpdateHalqaRequest` has no `focus` — the edit form silently discards changes to it
- duplicate schedule days are de-duped rather than rejected
- `validateSlot` runs inside `.peek()`
- `DashboardServiceImpl` has an unreachable null branch and calls `formatSchedule` twice

---

## Group 0 · Foundation — everything else depends on this

| ID | Task | Status | What's left |
|---|---|---|---|
| B1 | Halqa schedule as day + start/end slots | 🟡 | reject duplicate days · move `validateSlot` out of `.peek()` · dashboard shows the whole week instead of today's slot |
| B2 | Halqa focus (Hifz / Tajweed) | 🟡 | old rows backfilled; `UpdateHalqaRequest` still omits focus, so the edit form silently discards changes |
| B5 | Student memorized juz | ✅ | — |
| B14 | `fullName` on `JwtResponse` | ✅ | — |
| F0 | Design system — tokens, primitives, toast, `useForm` | 🟡 | AntD still installed (see F19) |
| F1 | App shell — sidebar, topbar, page titles | ✅ | nav count badges wired; sheikh counts narrow once B12 lands |
| F2 | Routing — student routes, sheikh access to `/students` | 🟡 | 3 student routes render a placeholder |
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
| F4 | Dashboard | ✅ | today's circles derived client-side from halqa slots; review queue is an empty state until B10 |
| F5 | Attendance | ✅ | reopening a circle restores the saved roll; re-saving says "updated" |
| F6 | Students list | ✅ | — |
| F7 | Student profile | ✅ | hero, tabs, juz map, tasmee, homework, attendance, guardian |
| F8 | Halqas | ✅ | Roll saved / Today / Scheduled, via `useSavedRolls` |
| F9 | Halqa detail | ✅ | circle averages are the mean of server-supplied per-student values |
| F12a | Record tasmee modal | ✅ | structured surah/ayah fields; sheikh defaults to the student's circle |

## Group 2 · Admin only

| ID | Task | Status | Notes |
|---|---|---|---|
| B4 | Sheikh riwayah + on-leave, richer `SheikhResponse` | ⬜ | |
| B11a | Admin dashboard payload | ⬜ | current response covers almost none of the screen |
| B4b | New fields on the create DTOs | 🟡 | halqa and student done; sheikh not |
| F10 | Sheikhs page | ✅ | Riwayah and Students columns show `—` until B4 |
| F12b | Add student / sheikh / halqa modals | ✅ | all three on the design system; modal pins header/footer and scrolls the body |
| F13 | Halqa schedule input | ✅ | repeatable day rows with add/remove, times to 10 PM · `scheduleText` separator still differs from the design (one line in `HalqaServiceImpl`) |
| F14 | Hide create buttons from sheikhs | ✅ | `canManage` on students and halqas; sheikhs page is admin-only by route |

## Group 3 · Sheikh only

| ID | Task | Status | Notes |
|---|---|---|---|
| B12 | Scope `GET /students` to the sheikh's halqas | ⬜ | the FE route is already open to them |
| B11b | Sheikh dashboard payload | ⬜ | same shape as B11a, scoped |
| F15 | Scoped nav counts and wording | ⬜ | labels done, counts not |
| F16 | Scope students / halqas / attendance to own circles | ⬜ | |
| F17 | Create buttons hidden | ✅ | covered by F14 |

## Group 4 · Student only

Read-only throughout.

| ID | Task | Status | Notes |
|---|---|---|---|
| B13 | Today's portion | ⛔ | no backend concept exists — needs a decision |
| B11c | Portal payload | ⬜ | next circle, stats, recent tasmee, homework |
| B9s | Own attendance window | ⬜ | same as B9, self-scoped |
| F11a | Portal home | ⬜ | design now computes "now or next" circle from the slots, not a fixed time |
| F11b | My progress | ⬜ | reuses `JuzMap` |
| F11c | My homework | ⬜ | |
| F11d | My attendance | ⬜ | |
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

```java
// Conversation — unique on the ordered user pair
User userA;  User userB;
LocalDateTime lastMessageAt;

// Message
Conversation conversation;
User sender;              // either side; role comes from the user
String body;              // @NotBlank, cap the length
LocalDateTime sentAt;     // @CreationTimestamp
LocalDateTime readAt;     // null until the counterpart opens the thread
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
| F19 | Remove Ant Design | 🟡 | **one file left** — `StudentPortalPage`, which needs B11c |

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
