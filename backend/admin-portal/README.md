# 🎯 Acceptopia Admin Portal Backend

Complete backend API for the Admin Portal with all administrative capabilities.

## 📋 Features

✅ **Admin Authentication** - JWT-based secure login  
✅ **User Management** - Full CRUD, filters, XP/streak override  
✅ **Quiz Management** - Create, edit, publish/unpublish quizzes  
✅ **Question Management** - Add/update/delete questions  
✅ **Gamification System** - Rewards, medals, XP management  
✅ **College Database** - Manage simulation data  
✅ **Resources Management** - File uploads with Multer  
✅ **Notifications** - Broadcast, targeted, scheduled  
✅ **Analytics & Dashboard** - MongoDB aggregations  

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Update the following in `.env`:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - Strong secret key (min 32 characters)
- `CORS_ORIGIN` - Frontend URL (default: http://localhost:5174)

### 3. Seed Admin User

Create initial admin account:

```bash
npm run seed
```

Default credentials:
- Email: `admin@acceptopia.com`
- Password: `admin123`

**⚠️ Change password immediately after first login!**

### 4. Start Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server runs on `http://localhost:5002` (or PORT from .env)

## 📁 Project Structure

```
admin-backend/
├── controllers/          # Business logic
│   ├── adminAuthController.js
│   ├── adminUserController.js
│   ├── adminQuizController.js
│   ├── adminRewardController.js
│   ├── adminCollegeController.js
│   ├── adminResourceController.js
│   ├── adminNotificationController.js
│   └── adminAnalyticsController.js
├── models/               # MongoDB schemas
│   ├── Admin.js
│   ├── User.js
│   ├── Quiz.js
│   ├── Question.js
│   ├── Reward.js
│   ├── College.js
│   ├── Resource.js
│   ├── Notification.js
│   └── UserProgress.js
├── routes/               # API routes
│   ├── adminAuthRoutes.js
│   ├── adminUserRoutes.js
│   ├── adminQuizRoutes.js
│   ├── adminRewardRoutes.js
│   ├── adminCollegeRoutes.js
│   ├── adminResourceRoutes.js
│   ├── adminNotificationRoutes.js
│   └── adminAnalyticsRoutes.js
├── middleware/           # Middleware functions
│   ├── authMiddleware.js
│   ├── errorMiddleware.js
│   └── uploadMiddleware.js
├── utils/                # Utility functions
│   ├── asyncHandler.js
│   └── generateToken.js
├── scripts/              # Utility scripts
│   └── seedAdmin.js
├── uploads/              # File uploads directory
│   ├── thumbnails/
│   ├── resources/
│   └── icons/
├── server.js             # Main server file
├── package.json
└── .env.example
```

## 🔌 API Endpoints

### Authentication
- `POST /api/admin/auth/login` - Admin login
- `GET /api/admin/auth/me` - Get current admin profile

### User Management
- `GET /api/admin/users` - Get all users (with filters)
- `GET /api/admin/users/:id` - Get user by ID
- `PATCH /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Soft delete user
- `PATCH /api/admin/users/:id/reset-streak` - Reset streak
- `PATCH /api/admin/users/:id/reset-xp` - Reset XP
- `PATCH /api/admin/users/:id/xp` - Assign XP
- `GET /api/admin/users/:id/progress` - Get quiz progress

### Quiz Management
- `POST /api/admin/quizzes` - Create quiz
- `GET /api/admin/quizzes` - Get all quizzes
- `GET /api/admin/quizzes/:id` - Get quiz by ID
- `PATCH /api/admin/quizzes/:id` - Update quiz
- `DELETE /api/admin/quizzes/:id` - Delete quiz
- `PATCH /api/admin/quizzes/:id/publish` - Publish/unpublish
- `POST /api/admin/quizzes/:id/questions` - Add question
- `PATCH /api/admin/questions/:id` - Update question
- `DELETE /api/admin/questions/:id` - Delete question

### Rewards/Gamification
- `POST /api/admin/rewards` - Create reward
- `GET /api/admin/rewards` - Get all rewards
- `GET /api/admin/rewards/:id` - Get reward by ID
- `PATCH /api/admin/rewards/:id` - Update reward
- `DELETE /api/admin/rewards/:id` - Delete reward

### College Management
- `POST /api/admin/colleges` - Create college
- `GET /api/admin/colleges` - Get all colleges
- `GET /api/admin/colleges/:id` - Get college by ID
- `PATCH /api/admin/colleges/:id` - Update college
- `DELETE /api/admin/colleges/:id` - Delete college
- `POST /api/admin/colleges/bulk` - Bulk upload

### Resources Management
- `POST /api/admin/resources` - Create resource (with file upload)
- `GET /api/admin/resources` - Get all resources
- `GET /api/admin/resources/:id` - Get resource by ID
- `PATCH /api/admin/resources/:id` - Update resource
- `DELETE /api/admin/resources/:id` - Delete resource

### Notifications
- `POST /api/admin/notifications/send` - Send to all users
- `POST /api/admin/notifications/user/:id` - Send to specific user
- `POST /api/admin/notifications/schedule` - Schedule notification
- `GET /api/admin/notifications` - Get all notifications
- `GET /api/admin/notifications/scheduled` - Get scheduled

### Analytics
- `GET /api/admin/analytics/overview` - Overview stats
- `GET /api/admin/analytics/quizzes` - Quiz analytics
- `GET /api/admin/analytics/gamification` - Gamification stats
- `GET /api/admin/analytics/errors` - Error logs

## 🔐 Authentication

All routes (except `/api/admin/auth/login`) require:
1. **JWT Token** in Authorization header: `Bearer <token>`
2. **Admin Role** - User must have `role: 'admin'` or `'super-admin'`

Example request:
```javascript
fetch('http://localhost:5002/api/admin/users', {
  headers: {
    'Authorization': 'Bearer YOUR_JWT_TOKEN',
    'Content-Type': 'application/json'
  }
})
```

## 📝 Notes

- **File Uploads**: Max 10MB by default (configurable via `MAX_FILE_SIZE`)
- **Soft Delete**: Users are soft-deleted (not permanently removed)
- **Pagination**: Most list endpoints support `page` and `limit` query params
- **Search**: Many endpoints support `search` query param for filtering
- **MongoDB**: Uses same database as main backend (or separate - configurable)

## 🛠️ Development

### Adding New Features

1. Create model in `models/`
2. Create controller in `controllers/`
3. Create routes in `routes/`
4. Add route to `server.js`

### Error Handling

All errors are handled by `errorMiddleware.js`. Use `asyncHandler` wrapper for async functions.

## 📦 Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **multer** - File upload handling
- **dotenv** - Environment variables
- **cors** - Cross-origin support

## 🚨 Production Checklist

- [ ] Change default admin password
- [ ] Set strong `JWT_SECRET` (32+ characters)
- [ ] Configure proper `CORS_ORIGIN`
- [ ] Set `NODE_ENV=production`
- [ ] Configure email service for notifications
- [ ] Set up file storage (S3, Cloudinary, etc.)
- [ ] Enable error logging service
- [ ] Set up monitoring/alerting
- [ ] Configure rate limiting
- [ ] Enable HTTPS

## 📄 License

ISC

---

**Built for Acceptopia Platform** 🚀

