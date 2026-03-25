# DDL提醒系统 - 课程作业截止日期管理

## Project Structure

```
.
├── backend/
│   ├── config/
│   │   ├── constants.ts        # JWT, server config
│   │   └── passport.ts         # JWT strategy
│   ├── db/
│   │   ├── index.ts            # DB connection (postgres.js + Drizzle)
│   │   ├── schema.ts           # Users, Courses, Assignments tables + Zod schemas
│   │   └── migrations/
│   │       ├── 0_init_add_user_model.sql
│   │       └── 1773568921329_add_courses_assignments.sql
│   ├── middleware/
│   │   ├── auth.ts             # JWT middleware (authenticateJWT, authenticateLocal)
│   │   └── errorHandler.ts     # Global error handler
│   ├── repositories/
│   │   ├── users.ts            # User CRUD
│   │   ├── courses.ts          # Course CRUD (per-user)
│   │   └── assignments.ts      # Assignment CRUD + toggle complete
│   ├── routes/
│   │   ├── auth.ts             # POST /api/auth/signup, /login, GET /me
│   │   ├── courses.ts          # CRUD /api/courses (auth required)
│   │   └── assignments.ts      # CRUD /api/assignments + PATCH toggle (auth required)
│   └── server.ts               # Express entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── custom/
│       │   │   ├── Login.tsx       # Login form
│       │   │   ├── Signup.tsx      # Signup form
│       │   │   └── OmniflowBadge.tsx
│       │   └── ui/                 # shadcn/ui components
│       ├── contexts/
│       │   └── AuthContext.tsx     # JWT auth state management
│       ├── lib/
│       │   ├── api.ts              # coursesApi, assignmentsApi fetch wrappers
│       │   └── utils.ts
│       ├── pages/
│       │   └── Index.tsx           # Main dashboard (all views inline)
│       ├── types/
│       │   └── index.ts            # Course, Assignment, FilterType, Priority types
│       ├── config/
│       │   └── constants.ts        # API_BASE_URL
│       ├── App.tsx                 # HashRouter + AuthProvider + route guards
│       └── index.css               # Tailwind v4 + Academic Focus Dark theme tokens
```

## Tech Stack

- **Backend**: Express.js + TypeScript + Drizzle ORM + postgres.js
- **Auth**: Passport.js JWT strategy + bcryptjs
- **Frontend**: React 18 + Vite + Tailwind CSS v4 + shadcn/ui
- **Routing**: React Router DOM (HashRouter)
- **Notifications**: Sonner toast

## Key Features

1. **User Auth** - JWT signup/login/logout, token persisted in localStorage
2. **Course Management** - Add/edit/delete courses with emoji + color customization
3. **Assignment Board** - Full CRUD, sorted by deadline, color-coded urgency
4. **DDL Alerts** - Auto-popup modal on login showing today's deadlines
5. **Urgency Signals** - Red (urgent <24h), Yellow (warning <72h), Green (ok)
6. **Filters** - By urgency level, course, and free-text search
7. **Stats Dashboard** - Completion rates, per-course progress, priority distribution
8. **Inline Course Creation** - Create new course directly from assignment form

## API Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/signup | No | Register user |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/courses | Yes | List user courses |
| POST | /api/courses | Yes | Create course |
| PUT | /api/courses/:id | Yes | Update course |
| DELETE | /api/courses/:id | Yes | Delete course (cascades assignments) |
| GET | /api/assignments | Yes | List user assignments (sorted by deadline) |
| POST | /api/assignments | Yes | Create assignment |
| PUT | /api/assignments/:id | Yes | Update assignment |
| PATCH | /api/assignments/:id/toggle | Yes | Toggle completion |
| DELETE | /api/assignments/:id | Yes | Delete assignment |

## Code Generation Guidelines

- All new entities follow: `schema.ts` → `repositories/` → `routes/` → `frontend/lib/api.ts` → component
- Repository methods accept `z.infer<typeof insertXSchema>` types; use `as InsertX` only in `.values()` calls
- All API responses: `{ success: boolean, data: T }`
- Frontend uses `HashRouter` — navigate with `useNavigate('/path')`, never `window.location.href = '/path'`
- Theme tokens are in `frontend/src/index.css` `:root` block using `oklch()` format
- Dark academic theme: background `oklch(0.178 0.022 264)`, surface `oklch(0.208 0.024 264)`, primary `oklch(0.585 0.22 264)`
