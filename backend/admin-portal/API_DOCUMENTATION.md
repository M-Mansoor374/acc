# 📚 Admin Portal Backend API Documentation

Complete API reference for the Acceptopia Admin Portal Backend.

## 🔐 Authentication

All endpoints (except login) require JWT authentication:

```
Authorization: Bearer <token>
```

---

## 1️⃣ Admin Authentication

### POST `/api/admin/auth/login`

Admin login endpoint.

**Request Body:**
```json
{
  "email": "admin@acceptopia.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "_id": "...",
    "name": "Admin User",
    "email": "admin@acceptopia.com",
    "role": "super-admin",
    "lastLogin": "2024-11-18T10:00:00.000Z"
  }
}
```

### GET `/api/admin/auth/me`

Get current admin profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Admin User",
    "email": "admin@acceptopia.com",
    "role": "super-admin"
  }
}
```

---

## 2️⃣ User Management

### GET `/api/admin/users`

Get all users with filters and pagination.

**Query Parameters:**
- `search` - Search by name or email
- `status` - Filter by status (active, inactive, suspended, all)
- `subscription` - Filter by subscription (premium, free, all)
- `xpFilter` - Filter by XP (high, medium, low, all)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

**Example:**
```
GET /api/admin/users?search=john&status=active&subscription=premium&page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "total": 1247,
  "page": 1,
  "pages": 63,
  "data": [...]
}
```

### GET `/api/admin/users/:id`

Get single user by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "xp": 2450,
    "streak": 15,
    "quizzesCompleted": 23,
    "subscription": "premium",
    "status": "active",
    "joinedDate": "2024-01-15T00:00:00.000Z"
  }
}
```

### PATCH `/api/admin/users/:id`

Update user details.

**Request Body:**
```json
{
  "name": "Updated Name",
  "xp": 3000,
  "streak": 20,
  "subscription": "premium",
  "status": "active"
}
```

### DELETE `/api/admin/users/:id`

Soft delete user (sets `isDeleted: true`).

### PATCH `/api/admin/users/:id/reset-streak`

Reset user streak to 0.

### PATCH `/api/admin/users/:id/reset-xp`

Reset user XP to 0.

### PATCH `/api/admin/users/:id/xp`

Assign XP to user.

**Request Body:**
```json
{
  "amount": 100,
  "action": "add"  // or "set"
}
```

### GET `/api/admin/users/:id/progress`

Get user's quiz progress history.

**Response:**
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "quizId": {...},
      "score": 85,
      "totalQuestions": 20,
      "correctAnswers": 17,
      "completed": true,
      "createdAt": "2024-11-18T10:00:00.000Z"
    }
  ]
}
```

---

## 3️⃣ Quiz Management

### POST `/api/admin/quizzes`

Create new quiz.

**Request Body:**
```json
{
  "title": "JavaScript Fundamentals",
  "description": "Test your JS knowledge",
  "category": "Programming",
  "difficulty": "medium",
  "thumbnail": "/uploads/thumbnails/quiz.jpg",
  "totalPoints": 100
}
```

### GET `/api/admin/quizzes`

Get all quizzes with filters.

**Query Parameters:**
- `category` - Filter by category
- `difficulty` - Filter by difficulty (easy, medium, hard)
- `isPublished` - Filter by publish status (true/false)
- `search` - Search in title/description
- `page`, `limit` - Pagination

### GET `/api/admin/quizzes/:id`

Get quiz by ID with questions.

### PATCH `/api/admin/quizzes/:id`

Update quiz.

### DELETE `/api/admin/quizzes/:id`

Delete quiz and all its questions.

### PATCH `/api/admin/quizzes/:id/publish`

Toggle publish/unpublish status.

### POST `/api/admin/quizzes/:id/questions`

Add question to quiz.

**Request Body:**
```json
{
  "questionText": "What is JavaScript?",
  "questionType": "mcq",
  "options": [
    { "text": "A programming language", "isCorrect": true },
    { "text": "A coffee brand", "isCorrect": false },
    { "text": "A framework", "isCorrect": false }
  ],
  "correctAnswers": ["0"],
  "points": 10,
  "explanation": "JavaScript is a programming language",
  "order": 1
}
```

### PATCH `/api/admin/questions/:id`

Update question.

### DELETE `/api/admin/questions/:id`

Delete question.

---

## 4️⃣ Rewards/Gamification

### POST `/api/admin/rewards`

Create new reward/medal.

**Request Body:**
```json
{
  "name": "First Steps",
  "description": "Complete your first quiz",
  "xpRequirement": 50,
  "icon": "star",
  "color": "#3B82F6",
  "type": "medal",
  "rarity": "common"
}
```

### GET `/api/admin/rewards`

Get all rewards.

**Query Parameters:**
- `isActive` - Filter by active status
- `search` - Search in name/description
- `page`, `limit` - Pagination

### GET `/api/admin/rewards/:id`

Get reward by ID with unlock statistics.

### PATCH `/api/admin/rewards/:id`

Update reward.

### DELETE `/api/admin/rewards/:id`

Delete reward.

---

## 5️⃣ College Management

### POST `/api/admin/colleges`

Create new college.

**Request Body:**
```json
{
  "name": "MIT",
  "country": "USA",
  "city": "Cambridge",
  "cost": {
    "tuition": 53790,
    "currency": "USD"
  },
  "acceptanceDifficulty": "very-hard",
  "acceptanceRate": 7.3,
  "ranking": 1,
  "programs": [
    {
      "name": "Computer Science",
      "department": "Engineering",
      "degree": "bachelor"
    }
  ],
  "majorCompatibility": ["CS", "Engineering"],
  "requirements": {
    "gpa": 3.9,
    "sat": 1500,
    "toefl": 100
  }
}
```

### GET `/api/admin/colleges`

Get all colleges.

**Query Parameters:**
- `country` - Filter by country
- `search` - Search in name/city/description
- `page`, `limit` - Pagination

### POST `/api/admin/colleges/bulk`

Bulk upload colleges (JSON array).

**Request Body:**
```json
{
  "colleges": [
    { "name": "College 1", ... },
    { "name": "College 2", ... }
  ]
}
```

---

## 6️⃣ Resources Management

### POST `/api/admin/resources`

Create resource with optional file upload.

**Form Data:**
- `title` - Resource title
- `description` - Description
- `type` - Type (article, tool, template, guide, video, pdf)
- `category` - Category
- `content` - Content (for articles)
- `isPremium` - Boolean
- `tags` - Array of tags
- `thumbnail` - File upload
- `resource` - File upload (for PDFs/videos)

### GET `/api/admin/resources`

Get all resources with filters.

**Query Parameters:**
- `type` - Filter by type
- `category` - Filter by category
- `isPremium` - Filter by premium status
- `search` - Search in title/description/tags

---

## 7️⃣ Notifications

### POST `/api/admin/notifications/send`

Send notification to all users.

**Request Body:**
```json
{
  "title": "New Feature Available",
  "message": "Check out our new quiz feature!",
  "type": "email",  // email, push, in-app, broadcast
  "target": "all"   // all, premium, free
}
```

### POST `/api/admin/notifications/user/:id`

Send notification to specific user.

### POST `/api/admin/notifications/schedule`

Schedule notification.

**Request Body:**
```json
{
  "title": "Weekly Reminder",
  "message": "Don't forget to complete your quizzes!",
  "type": "push",
  "target": "all",
  "scheduledAt": "2024-11-25T10:00:00.000Z"
}
```

### GET `/api/admin/notifications`

Get all notifications.

### GET `/api/admin/notifications/scheduled`

Get scheduled notifications.

---

## 8️⃣ Analytics

### GET `/api/admin/analytics/overview`

Get overview dashboard statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1247,
    "activeUsersToday": 892,
    "activeUsersWeek": 1105,
    "activeUsersMonth": 1200,
    "premiumSubscribers": 234,
    "totalQuizzesTaken": 15432,
    "totalSimulationsDone": 8521,
    "activeStreakUsers": 567,
    "avgXP": 1850,
    "weeklyGrowth": 12.5,
    "monthlyGrowth": 18.3
  }
}
```

### GET `/api/admin/analytics/quizzes`

Get quiz analytics.

**Response includes:**
- Total quizzes
- Published quizzes
- Daily attempts (last 30 days)
- Average score
- Most popular quizzes

### GET `/api/admin/analytics/gamification`

Get gamification analytics.

**Response includes:**
- XP distribution
- Average/max streak
- Medal unlock statistics
- Top users leaderboard

---

## 🔒 Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

**Common Status Codes:**
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Server Error

---

## 📝 Notes

- All timestamps are in ISO 8601 format
- Pagination defaults: `page=1`, `limit=20`
- File uploads max size: 10MB (configurable)
- JWT tokens expire in 7 days (configurable)
- Soft delete is used for users (not permanent)

---

**For more details, see the README.md file.**

