# TaskFlow — Task Management System

A full-stack task management application with secure JWT authentication, role-based access (Admin/User), a drag-and-drop Kanban board, and a team dashboard.

**Stack:** React.js · Spring Boot · Spring Security · Spring Data JPA · MySQL · JWT

---

## Project Structure

```
taskflow/
├── backend/          Spring Boot REST API
└── frontend/         React single-page app
```

---

## Prerequisites

Install these before you start:

| Tool | Version | Check with |
|---|---|---|
| Java JDK | 17 or higher | `java -version` |
| Maven | 3.8+ | `mvn -version` |
| Node.js | 18+ | `node -version` |
| npm | 9+ | `npm -version` |
| MySQL | 8.0+ | `mysql --version` |

---

## 1. Database Setup

You don't need to manually create tables — Hibernate creates them automatically. You only need MySQL running and a database user.

```sql
-- Open MySQL shell (mysql -u root -p) and run:
CREATE DATABASE IF NOT EXISTS taskflow_db;
```

That's it. The app will create the `users` and `tasks` tables on first run (`spring.jpa.hibernate.ddl-auto=update`).

---

## 2. Backend Setup (Spring Boot)

```bash
cd taskflow/backend
```

### Configure database credentials

Open `src/main/resources/application.properties` and update these two lines to match your MySQL setup:

```properties
spring.datasource.username=root
spring.datasource.password=root
```

### Run the backend

```bash
mvn clean install
mvn spring-boot:run
```

The API will start at **http://localhost:8080**

Verify it's running:
```bash
curl http://localhost:8080/api/health
# {"status":"UP","service":"TaskFlow Backend"}
```

---

## 3. Frontend Setup (React)

Open a **new terminal** (keep the backend running):

```bash
cd taskflow/frontend
npm install
npm start
```

The app will open at **http://localhost:3000**

The `.env` file already points the frontend at `http://localhost:8080/api` — no changes needed if you used the default backend port.

---

## 4. Using the App

1. Go to `http://localhost:3000` → redirects to `/login`
2. Click **Create one** → register a new account
   - Choose **Admin** to create/manage all tasks, or **Team member** for a regular user
3. You'll land on the **Dashboard** showing task counts
4. Go to **Task Board** to create tasks, assign them to teammates, and drag cards between To Do / In Progress / Done
5. Go to **Team** to see everyone registered and their task completion stats

Register a second account (e.g. as Admin) to test assigning tasks between users.

---

## API Endpoints Reference

| Method | Endpoint | Auth required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create account, returns JWT |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/tasks` | Yes | List all tasks |
| GET | `/api/tasks?assignedToMe=1` | Yes | List tasks assigned to current user |
| GET | `/api/tasks/{id}` | Yes | Get one task |
| POST | `/api/tasks` | Yes | Create a task |
| PUT | `/api/tasks/{id}` | Yes | Update a task |
| PATCH | `/api/tasks/{id}/status` | Yes | Update only the status (used by drag-drop) |
| DELETE | `/api/tasks/{id}` | Yes | Delete a task |
| GET | `/api/tasks/summary` | Yes | Task counts by status |
| GET | `/api/users` | Yes | List all users (for the assignee dropdown) |

All authenticated requests need the header:
```
Authorization: Bearer <jwt-token-from-login>
```

---

## Troubleshooting

**Backend won't start — "Access denied for user"**
Your MySQL username/password in `application.properties` doesn't match your local MySQL setup. Update it.

**Backend won't start — "Unknown database"**
Run `CREATE DATABASE taskflow_db;` in MySQL first, or make sure the connection URL has `createDatabaseIfNotExist=true` (it does, by default, in this project).

**Frontend shows "Could not load tasks"**
The backend isn't running, or it's running on a different port than `8080`. Check the backend terminal for errors, and check `frontend/.env` matches the backend's actual port.

**CORS error in browser console**
Make sure the frontend is running on `http://localhost:3000` exactly — that's the only origin currently allowed in `application.properties` under `app.cors.allowedOrigins`. Add more comma-separated origins there if needed.

**Port 8080 or 3000 already in use**
Backend: change `server.port` in `application.properties`.
Frontend: run `PORT=3001 npm start` instead, and update `REACT_APP_API_URL` if you also changed the backend port.

---

## Resume / Portfolio Notes

Feature highlights you can point to in an interview:
- JWT-based stateless authentication with Spring Security (`SecurityFilterChain`, custom `OncePerRequestFilter`)
- Role-based structure (Admin/User) enforced via Spring Security authorities
- Clean separation of concerns: Controller → Service → Repository → Entity
- DTOs used at API boundaries instead of exposing JPA entities directly
- Global exception handling with `@RestControllerAdvice`
- React Context API for global auth state, Axios interceptors for automatic token attachment and 401 handling
- Drag-and-drop Kanban UI built with native HTML5 drag events (no extra library)
