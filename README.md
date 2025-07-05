# Task Management Application

A modern, full-stack task management application built with Next.js, React, Prisma, and NextAuth.js.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Entity Relationship Model (ERM)](#entity-relationship-model-erm)
- [Use Case Diagram](#use-case-diagram)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Bonus](#bonus)

## Features

- User authentication and authorization with registration and password recovery

- Create, read, update, and delete tasks

- Assign tasks to team members

- Task status tracking (Todo, In Progress, Done)

- Tagging system for better organization

- Responsive design

  

## Tech Stack

- **Frontend**: 
  - Next.js 14
  - React 18
  - TypeScript
  - Tailwind CSS
  - Shadcn UI Components
  - Zod – for client-side form validation and schema enforcement


- **Backend**:
  - Next.js API Routes
  - Prisma ORM
  - SQLite (can be configured for other databases)
  - Auth.js for authentication
  - Bcrypt for password hashing
  - Node-mailer for sending emails
  - Node-cron for scheduling tasks

- **Development Tools**:
  - ESLint
  - TypeScript
  - PNPM
  
  

## Getting Started

### Prerequisites

- Node.js 18+
- PNPM 8+
- SQLite (or your preferred database)

### Installation

1. Clone the repository:
   ```bash
   git clone "this-repository"
   cd task-management-app
   git checkout main
   ```
   
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.local.example .env.local && cp .env.example .env
   # Update the environment variables in .env.local and .env
   ```

4. Set up the database:
   ```bash
   pnpm prisma:migrate # Initialize the database 
   pnpm prisma:generate # Generate Prisma client 
   ```
   
5. Run the development server:
   ```bash
   pnpm dev
   ```
6. Generate auth secret:
   ```bash
   pnpm exec auth secret # It will create a secret in .env.local 
   ```
7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Entity Relationship Model (ERM)

```mermaid
erDiagram
    USER ||--o{ TASK : "creates (CreatedTasks)"
    USER ||--o{ TASK : "assigned to (AssignedTasks)"
    USER ||--o{ SESSION : "has"
    TASK }o--o{ TAG : "TaskTags"
    TASK ||--o{ ATTACHMENT : "has (TaskAttachments)"
    VERIFICATION_TOKEN }o--|| USER : "UserVerificationToken"
    
    USER {
        string id PK "cuid()"
        string name
        string username UK
        string email UK
        string passwordHash
        datetime emailVerified "email_verified"
        string image "nullable"
    }
    
    TASK {
        string id PK "cuid()"
        string title
        string description
        datetime dueDate
        enum status "TODO|IN_PROGRESS|DONE, default: TODO"
        string createdById FK
        string assignedToId FK "nullable"
    }
    
    TAG {
        string id PK "cuid()"
        string name UK
    }
    
    SESSION {
        string id PK "cuid()"
        string sessionToken UK "session_token"
        string userId FK "user_id"
        datetime expires
    }
    
    VERIFICATION_TOKEN {
        string identifier
        string token
        datetime expires
        string identifier_token_composite UK
    }
    
    ATTACHMENT {
        string id PK "cuid()"
        string taskId FK
        string name
        string url
        int size
        String type
        datetime createdAt
    }
```

## Use Case Diagram

```mermaid
flowchart TD
    %% Actors
    Guest([Guest])
    User([User])
    
    %% Authentication
    Register((Register))
    Login((Login))
    RecoverPassword((Recover Password))
    
    %% Task Operations
    ViewTasks((View Tasks))
    CreateTask((Create Task))
    EditTask((Edit Task))
    DeleteTask((Delete Task))
    
    %% Task Features
    AddTags((Add Tags))
    FilterSort((Filter & Sort Tasks))
    AssignTask((Assign Task))
    
    %% Relationships
    Guest --> Register
    Guest --> Login
    Guest --> RecoverPassword
    
    User --> ViewTasks
    User --> CreateTask
    User --> EditTask
    User --> DeleteTask
    User --> AddTags
    User --> FilterSort
    User --> AssignTask
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `GET /api/auth/forgot-password` - Send recovery mail
- `POST /api/auth/forgot-password/new-password` - Set new password
- `POST /api/auth/verify` - Verify token

### Tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Users
- `GET /api/users` - Get all users

## Environment Variables

Create a `.env.local` and `.env` files in the root directory and add the following variables:

```env
##.env.local files
NEXT_BASE_URL="Enter your base url"

# Use your own gmail SMTP credentials, for my case I use Gmail to avoid security issues
SMTP_EMAIL="your_gmail_email"
SMTP_PASSWORD="your_app_password"

# The auth secret is generated using `pnpm auth:secret`
# AUTH_SECRET="your_auth_secret"

# You can add other environment variables here
```

```env
##.env files
# You can replace this with your own connection string or keep the default value when you want to use SQLite
DATABASE_URL="file:./dev.db"
```
> Please refer to this link for more information about how to create a gmail app-password: https://support.google.com/accounts/answer/185833?hl=en

## Development

### Running Locally

1. Start the development server:
   ```bash
   pnpm dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database Management

- Run migrations:
  ```bash
  pnpm prisma:migrate
  ```

- Generate Prisma client:
  ```bash
  pnpm prisma:generate
  ```

## Project Structure
```bash
rjben-react-1/
├── app/                    # App Router directory (Next.js 13+)
│   ├── (main)/             # Dashboard Page
│   ├── api/                # API route handlers
│   │   ├── auth/           # Authentication API endpoints
│   │   └── tasks/          # Tasks API endpoints
│   ├── authentification/   # Authentication pages
│   │   ├── login/          # Login page
│   │   ├── register/       # Registration page
│   │   └── forgot-password/ # Password recovery
│   ├── globals.css         # Global styles
│   └── layout.tsx          # Root layout component
│
├── components/             # Reusable React components
│   ├── authentification/               # Authentication components
│   ├── tasks/              # Task-related components
│   └── ui/                 # UI components (buttons, inputs, etc.)
│
├── hooks/                  # Custom React hooks
│
├── lib/                    # Library code and utilities
│
├── prisma/                 # Database schema and migrations
│   ├── migrations/         # Database migration files
│   └── schema.prisma       # Prisma schema definition
│
├── public/                 # Static files
│   └── ...                 # Images, fonts, etc.
....
```

## Screenshots
#### Login Page
![img.png](img.png)

#### Register Page
![img_1.png](img_1.png)

#### Recovery password Page
![img_3.png](img_3.png)

#### Dashboard 
- Light theme
![img_6.png](img_6.png)
- Dark theme
![img_7.png](img_7.png)


#### Create or Edit Task
![img_8.png](img_8.png)

# BONUS
- Toggle between dark and light modes
- Send an email with a link to reset the password
- Send an email with a link to verify the account
- Upload files to tasks
- Send hourly emails for overdue tasks
- Send emails to both assigned and unassigned users



