# Team Task Tracker

A full-stack Team Task Management application built with Next.js, TypeScript, MongoDB and Tailwind CSS.

Team Task Tracker helps users create teams, manage team members and organize tasks in one place.

## 🚀 Features

- User Registration and Login
- JWT Authentication
- Secure User Profile
- Create and Manage Teams
- Add Members to Teams
- View Team Members
- Task Management APIs (Create, Read, Update and Delete)
- Dashboard with Team Statistics
- Responsive User Interface
- MongoDB Database Integration

## 🛠️ Tech Stack

**Frontend:**
- Next.js
- React.js
- TypeScript
- Tailwind CSS

**Backend:**
- Next.js API Routes
- Node.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

**Tools:**
- Git & GitHub
- Postman
- VS Code

## 📁 Project Structure

```text
team-task-tracker/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── teams/
│   │   └── user/
│   │
│   ├── dashboard/
│   ├── login/
│   ├── register/
│   └── teams/
│
├── lib/
│   ├── auth.ts
│   └── db.ts
│
├── models/
│   ├── User.ts
│   ├── Team.ts
│   └── Task.ts
│
├── public/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open Project Folder

```bash
cd team-task-tracker
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your actual MongoDB connection string and a strong secret key.

### 5. Run Development Server

```bash
npm run dev
```

Open your browser:

http://localhost:3000

## 🔐 Authentication

The application uses JWT-based authentication.

Users can:
- Register a new account.
- Login with email and password.
- Access protected APIs using a Bearer Token.

## 🧪 API Testing

APIs can be tested using Postman.

Authentication:

- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`

Teams:

- POST `/api/teams`
- GET `/api/teams`

Team Members:

- POST `/api/teams/[teamId]/members`
- GET `/api/teams/[teamId]/members`

Tasks:

- POST `/api/teams/[teamId]/tasks`
- GET `/api/teams/[teamId]/tasks`
- GET `/api/teams/[teamId]/tasks/[taskId]`
- PATCH `/api/teams/[teamId]/tasks/[taskId]`
- DELETE `/api/teams/[teamId]/tasks/[taskId]`

## 🔒 Security

- Environment variables are kept private.
- JWT authentication protects private APIs.
- Passwords should be securely hashed.
- Never upload `.env` or `.env.local` files to GitHub.

## 👨‍💻 Author

**Sonu Pandit**

- GitHub: https://github.com/sonu22957

## 📄 License

This project is created for learning and portfolio purposes.