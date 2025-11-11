# Project Management Application

A full-stack project management application with JWT authentication, drag-and-drop task boards, and activity logging.

## Tech Stack

- **Frontend**: React, Bootstrap, React Router, Axios, @hello-pangea/dnd
- **Backend**: Python, Flask, Flask-JWT-Extended, Flask-SQLAlchemy
- **Database**: PostgreSQL

## Features

- **Authentication**: JWT-based login and signup with role-based access
- **Dashboard**: View all user projects
- **Project Details**: Drag-and-drop task board with three columns (To Do, In Progress, Done)
- **Task Management**: Create, edit, delete, and assign tasks to users
- **Activity Logs**: Track all project activities
- **User Profile**: View and update user information

## Prerequisites

- Node.js 22+
- Python 3.9+
- PostgreSQL

## Setup Instructions

### 1. Database Setup

Install and start PostgreSQL, then create the database:

```bash
# Install PostgreSQL (Amazon Linux 2023)
sudo dnf install postgresql15 postgresql15-server -y

# Initialize and start PostgreSQL
sudo postgresql-setup --initdb
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres psql -c "CREATE DATABASE project_management;"
sudo -u postgres psql -c "CREATE USER postgres WITH PASSWORD 'postgres';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE project_management TO postgres;"
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies (already installed)
pip3 install -r requirements.txt

# Run the Flask server
python3 app.py
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies (already installed)
npm install

# Start the React development server
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/projects/:projectId/tasks` - Get all tasks for a project
- `POST /api/projects/:projectId/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Activity Logs
- `GET /api/projects/:projectId/activities` - Get activity logs for a project

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Users
- `GET /api/users` - Get all users (for task assignment)

## Default Configuration

### Backend (.env)
```
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-key-change-in-production
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/project_management
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Usage

1. Start the backend server: `cd backend && python3 app.py`
2. Start the frontend server: `cd frontend && npm start`
3. Open browser to `http://localhost:3000`
4. Sign up for a new account or login
5. Create projects and manage tasks with drag-and-drop functionality

## Project Structure

```
project-management-app/
├── backend/
│   ├── app.py              # Main Flask application
│   ├── models.py           # Database models
│   ├── config.py           # Configuration
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── contexts/       # React contexts (Auth)
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   ├── App.js          # Main App component
    │   └── index.js        # Entry point
    ├── package.json
    └── .env               # Environment variables
```

## Security Notes

- Change the SECRET_KEY and JWT_SECRET_KEY in production
- Use environment variables for sensitive data
- Implement HTTPS in production
- Add rate limiting for API endpoints
- Implement proper CORS configuration for production

## License

MIT
