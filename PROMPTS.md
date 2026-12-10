# Prompts & AI Assistance Log — The Data Hub

This log documents the developer prompts and scope of AI assistance across **Sprint 10** and **Sprint 11** for **The Data Hub**.

---

## Sprint 11 Prompt: Fullstack System Integration (React + Spring Boot 3 + MongoDB Atlas + Cloudinary)

### Scope of AI Assistance
- **Workspace Integration**: Reused Sprint 08's React + Vite "Midnight Matinee" UI system (`client/`) and upgraded Sprint 10's Express/Mongoose backend (`legacy-express/`) into a layered Java 17 / Spring Boot 3 REST API (`server/`).
- **Backend Architecture**: Implemented `CorsConfig` (`WebMvcConfigurer` with `app.client-url`), `CloudinaryConfig` & `CloudinaryService` (`cloudinary-http5`), layered `Post` / `User` models, repositories, DTOs with Jakarta validation, and `GlobalExceptionHandler` (`@RestControllerAdvice`).
- **Frontend Integration**: Built `src/api/postApi.js`, `useEffect` + `AbortController` fetch on mount, separate `loading` / `error` / `posts` states with skeleton & Retry UI, multipart `FormData` submission with client-side type/size validation, live image preview, and instant local state updates on create/delete.

### Developer Prompt:
```text
Integrate the React + Vite SPA (Sprint 08) and the MongoDB Atlas REST API (Sprint 10) into one working fullstack app (Sprint 11: Fullstack System Integration).
- Phase 1 (P0): Spring Boot 3 backend on port 5000 (/api/posts), explicit CORS via WebMvcConfigurer using app.client-url (no "*"), React src/api/postApi.js using VITE_API_URL, .env.example files, useEffect GET /api/posts with AbortController.
- Phase 2 (P1): React form (title, content, author) updating local state on create, Delete button per card removing post by Mongo id, separate loading/error/posts states with skeleton, Retry button, empty state, and disabled submit button while in-flight. Layered Spring Boot backend (controller, service, repository, model, dto, exception) with @Valid DTOs, @RestControllerAdvice JSON errors (timestamp, status, message), and 201/204/404 status codes.
- Phase 3 (P2): Live image preview and multipart FormData upload with client/server validation (JPG/PNG/WEBP, max 2MB), Cloudinary Java SDK (cloudinary-http5) storing only thumbnailUrl and thumbnailPublicId in MongoDB, cleanup from Cloudinary on delete, ${ENV_VAR} placeholders in application.properties, application-example.properties, .gitignore protection, Dockerfile, README.md, and PROMPTS.md.
```

---

## Sprint 10 Prompt: Persistent MongoDB Atlas Storage & Interactive API Console

### Scope of AI Assistance
- **Logic Design:** Mongoose schemas, reference population, custom ANSI request logging, mock JWT token logic, and Express error handling.
- **CSS Styling:** Modern glassmorphism UI, gradient accents, status tags, and responsive two-column interactive tester layout.

### Developer Prompt:
```text
Take my existing Express "Data Hub" API from Sprint 09 and upgrade it from in-memory arrays to persistent cloud storage on MongoDB Atlas using Mongoose.
Requirements:
1. Logic:
   - Connect to MongoDB Atlas securely using MONGO_URI in .env with dotenv.
   - Schemas: User (name, unique lowercase email) and Post (title, content, authorId ref User).
   - CRUD Routes: GET /posts (populated), GET /posts/recent (top 3), GET /posts/:id, POST /posts, PUT /posts/:id, DELETE /posts/:id, GET & POST /users, POST /login (mock JWT), GET /health.
   - Enforce unified response envelope: { success, message, data }.
   - Colored request logger middleware measuring latency in ms.
   - Database seed script (/seed.js) with 3 users and 8 realistic posts.
2. CSS & UI:
   - Modern dark landing page at GET / with neon-accent hero, live MongoDB connection indicator, real-time database counters, and an interactive API tester console.
   - Footer section with developer profile: Vinayak Sharma (GitHub, LinkedIn, Gmail).
```
