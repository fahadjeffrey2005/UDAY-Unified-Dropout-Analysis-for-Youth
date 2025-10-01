# SIH Website - Full-Stack Web Application

A modern full-stack web application built for the Smart India Hackathon platform with role-based authentication and a beautiful dark theme dashboard.

## 🚀 Features

- **Frontend**: React 18 with TypeScript
- **Styling**: TailwindCSS with shadcn/ui components
- **Backend**: Node.js with Express
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT-based with role management (Student, Teacher, Admin)
- **Theme**: Dark/Light mode support
- **State Management**: Zustand for client-side state
- **API Client**: Axios with React Query for data fetching

## 🏗️ Project Structure

```
SIH website/
├── backend/                 # Node.js + Express API
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   └── server.js           # Main server file
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── lib/            # Utilities and API client
│   │   ├── store/          # State management
│   │   └── App.tsx         # Main app component
│   └── public/             # Static assets
└── package.json            # Root package.json
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install-all
```

### 2. Environment Setup

Create a `.env` file in the `backend` directory:

```bash
cp backend/env.example backend/.env
```

Update the `.env` file with your configuration:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sih-website
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### 3. Start the Application

```bash
# Start both backend and frontend in development mode
npm run dev

# Or start them separately:
# Backend only
npm run server

# Frontend only
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔐 Authentication & Roles

### User Roles

1. **Student**: Basic access to dashboard and profile
2. **Teacher**: Access to student management and course tools
3. **Admin**: Full system access including user management

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

#### Users (Admin only)
- `GET /api/users` - Get all users with pagination
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats/overview` - Get user statistics

#### Dashboard (Role-based)
- `GET /api/dashboard` - Get general dashboard data
- `GET /api/dashboard/student` - Get student dashboard (Student only)
- `GET /api/dashboard/teacher` - Get teacher dashboard (Teacher only)
- `GET /api/dashboard/admin` - Get admin dashboard (Admin only)
- `GET /api/dashboard/notifications` - Get user notifications
- `PUT /api/dashboard/notifications/:id/read` - Mark notification as read

## 🎨 UI Components

The application uses shadcn/ui components with TailwindCSS:

- **Button**: Various button styles and sizes
- **Card**: Content containers with headers and footers
- **Input**: Form inputs with validation
- **Avatar**: User profile pictures with fallbacks
- **Dropdown Menu**: User menu and navigation
- **Theme Toggle**: Dark/Light mode switcher

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start both frontend and backend
npm run server       # Start backend only
npm run client       # Start frontend only

# Production
npm run build        # Build frontend for production
npm start           # Start production server

# Installation
npm run install-all # Install all dependencies
```

### Code Structure

- **Components**: Reusable UI components in `frontend/src/components/`
- **Pages**: Route components in `frontend/src/pages/`
- **API**: Centralized API client in `frontend/src/lib/api.ts`
- **Store**: Global state management in `frontend/src/store/`
- **Models**: Database schemas in `backend/models/`
- **Routes**: API endpoints in `backend/routes/`

## 🚀 Deployment

### Backend Deployment

1. Set production environment variables
2. Build and start the server:
   ```bash
   cd backend
   npm start
   ```

### Frontend Deployment

1. Build the React app:
   ```bash
   cd frontend
   npm run build
   ```
2. Serve the `build` folder with a web server

### Environment Variables

Make sure to set these environment variables in production:

- `NODE_ENV=production`
- `MONGODB_URI=your-production-mongodb-uri`
- `JWT_SECRET=your-secure-jwt-secret`
- `FRONTEND_URL=your-frontend-url`

## 📝 API Documentation

### Authentication Flow

1. User registers/logs in
2. Server returns JWT token with user role
3. Client stores token and redirects to role-specific dashboard:
   - Student → `/dashboard/student`
   - Teacher → `/dashboard/teacher`
   - Admin → `/dashboard/admin`
4. Client includes token in API requests
5. Server validates token and role on protected routes
6. Role-based access control prevents unauthorized access

### Error Handling

The API returns consistent error responses:

```json
{
  "message": "Error description",
  "errors": [] // Validation errors (if any)
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
