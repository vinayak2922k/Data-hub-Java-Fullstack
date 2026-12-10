# The Data Hub — Fullstack System Integration (Sprint 11)

A fullstack editorial publishing platform integrating a **React 18 + Vite** single-page application (`client/`) with a **Java 17 / Spring Boot 3** REST API (`server/`) backed by **MongoDB Atlas** and **Cloudinary** image storage.

---

## Architecture & Project Structure

```text
Sprint 11/
├── client/                         # React + Vite SPA (reused & adapted from Sprint 08)
│   ├── src/
│   │   ├── api/postApi.js          # Fetch client reading import.meta.env.VITE_API_URL
│   │   ├── components/             # Navbar, PostForm, PostCard, PostGrid, Skeleton, EmptyState, Footer
│   │   ├── styles/                 # Midnight Matinee CSS tokens & global styles
│   │   ├── App.jsx                 # AbortController mount fetch, CRUD state, Retry handling
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                         # Spring Boot 3 REST API (upgraded from Sprint 10 models/endpoints)
│   ├── src/main/java/com/datahub/api/
│   │   ├── config/                 # CorsConfig (WebMvcConfigurer), CloudinaryConfig
│   │   ├── controller/             # PostController, UserController, HealthController
│   │   ├── dto/                    # PostRequest, PostUpdateRequest, PostResponse, UserRequest, UserResponse, ApiErrorResponse
│   │   ├── exception/              # GlobalExceptionHandler (@RestControllerAdvice), custom exceptions
│   │   ├── model/                  # Post (@Document("posts")), User (@Document("users"))
│   │   ├── repository/             # PostRepository, UserRepository
│   │   ├── service/                # PostService, UserService, CloudinaryService
│   │   └── DataHubApplication.java
│   ├── src/main/resources/
│   │   ├── application.properties
│   │   └── application-example.properties
│   ├── Dockerfile                  # Multi-stage Java 17 Maven build for Render / Railway
│   ├── .env.example
│   ├── mvnw / mvnw.cmd             # Maven Wrapper
│   └── pom.xml
│
├── legacy-express/                 # Original Sprint 10 Node/Express reference backend
├── Prompts.md                      # AI assistance & developer prompts log
└── README.md
```

---

## Tech Stack

- **Frontend**: React 18, Vite 6, native `fetch` with `AbortController`, `FormData` multipart upload, Midnight Matinee editorial UI
- **Backend**: Java 17, Spring Boot 3.3.5, Spring Web, Spring Data MongoDB, Jakarta Bean Validation, Lombok
- **Database**: MongoDB Atlas (`posts` & `users` collections)
- **Media Storage**: Cloudinary (`com.cloudinary:cloudinary-http5`)

---

## Environment Variables

### Server (`server/.env`)

Copy `server/.env.example` to `server/.env` (or export variables in your shell):

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | HTTP port for Spring Boot server | `5000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://<user>:<password>@cluster0.mongodb.net/datahub?...` |
| `CLIENT_URL` | Allowed CORS origin for the frontend | `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |

> Never commit `.env` or real credentials. `server/src/main/resources/application-example.properties` documents all `${ENV_VAR}` placeholders safely for version control.

### Client (`client/.env`)

Copy `client/.env.example` to `client/.env`:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for backend REST endpoints | `http://localhost:5000/api` |

---

## Local Setup & Running

### 1. Run the Spring Boot Backend (`server/`)

```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI and Cloudinary credentials in server/.env

./mvnw spring-boot:run
# Or on Windows PowerShell:
# .\mvnw.cmd spring-boot:run
# Or if Maven is installed globally:
# mvn spring-boot:run
```

The API will listen on `http://localhost:5000`.

### 2. Run the React + Vite Frontend (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoint Reference

| Method | Endpoint | Content Type | Description | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | `application/json` | Server & MongoDB Atlas status with post/user counts | `200` |
| `GET` | `/api/posts` | `application/json` | Retrieve all posts (newest first) with resolved author details | `200` |
| `GET` | `/api/posts/recent` | `application/json` | Retrieve top 3 most recent posts | `200` |
| `GET` | `/api/posts/{id}` | `application/json` | Retrieve a single post by Mongo ID | `200`, `404` |
| `POST` | `/api/posts` | `multipart/form-data` | Create post (`title`, `content`, optional `author`/`authorId`, optional `thumbnail` JPG/PNG/WEBP ≤ 2 MB) | `201`, `400`, `413` |
| `POST` | `/api/posts` | `application/json` | Create post without file attachment via `@Valid` JSON DTO | `201`, `400` |
| `PUT` | `/api/posts/{id}` | `application/json` | Update post `title` and `content` | `200`, `400`, `404` |
| `DELETE` | `/api/posts/{id}` | — | Delete post from MongoDB and remove associated Cloudinary image | `204`, `404` |
| `GET` | `/api/users` | `application/json` | List all registered authors | `200` |
| `GET` | `/api/users/{id}` | `application/json` | Retrieve a user by Mongo ID | `200`, `404` |
| `POST` | `/api/users` | `application/json` | Create a new author (`name`, unique `email`) | `201`, `400`, `409` |

### Error Response Shape (`@RestControllerAdvice`)

```json
{
  "timestamp": "2026-12-10T15:00:00Z",
  "status": 400,
  "message": "Post title must be between 3 and 120 characters",
  "errors": {
    "title": "Post title must be between 3 and 120 characters"
  }
}
```

---

## Screenshots

> Add screenshots of the running application here after verification:
> - **Main Feed & Composer**: `docs/screenshots/feed-and-composer.png`
> - **Image Preview & Cloudinary Upload**: `docs/screenshots/multipart-upload-preview.png`
> - **Backend Offline & Retry State**: `docs/screenshots/error-retry-state.png`
> - **MongoDB Atlas Document (`thumbnailUrl`)**: `docs/screenshots/atlas-document.png`

---

## Author

- **Vinayak Sharma**
- GitHub: [vinayak2922k](https://github.com/vinayak2922k)
- LinkedIn: [Vinayak Sharma](https://www.linkedin.com/in/vinayak2922k)
- Email: [vinayaksharma2289@gmail.com](mailto:vinayaksharma2289@gmail.com)
