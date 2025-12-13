# MERN Authentication Backend

A complete authentication system for MERN stack applications using Node.js, Express, MongoDB, and JWT.

## Features

- ✅ User registration (signup)
- ✅ User login
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Protected routes middleware
- ✅ User profile with XP, streak, and medals
- ✅ Input validation
- ✅ Error handling

## Project Structure

```
backend/
├── controllers/
│   └── authController.js       # Auth logic (signup, login)
├── middleware/
│   └── authMiddleware.js       # JWT verification middleware
├── models/
│   └── User.js                 # User schema
├── routes/
│   └── authRoutes.js           # Auth routes
├── utils/
│   └── generateToken.js        # JWT token generator
├── .env.example                # Environment variables template
├── .gitignore
├── package.json
├── server.js                   # Main server file
└── README.md
```

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Setup environment variables:**
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mern-auth
JWT_SECRET=your-super-secret-jwt-key
```

3. **Start MongoDB:**
Make sure MongoDB is running on your system.

4. **Run the server:**
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication Routes

#### 1. Register User (Signup)
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": null,
    "provider": "local",
    "xp": 0,
    "streak": 0,
    "medals": []
  }
}
```

#### 2. Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": null,
    "provider": "local",
    "xp": 0,
    "streak": 0,
    "medals": []
  }
}
```

### Error Responses

```json
{
  "success": false,
  "message": "Error message here"
}
```

## Using Protected Routes

To protect routes, use the `protect` middleware:

```javascript
const { protect } = require('./middleware/authMiddleware');

// Example protected route
router.get('/profile', protect, async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});
```

**Making authenticated requests:**
```http
GET /api/profile
Authorization: Bearer <your-jwt-token>
```

## User Schema

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  avatar: String (default: null),
  provider: String (default: "local"),
  xp: Number (default: 0),
  streak: Number (default: 0),
  medals: Array (default: []),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

## Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT tokens expire in 7 days
- ✅ Password field not returned by default
- ✅ Email validation
- ✅ Input sanitization
- ✅ Error messages don't expose sensitive information

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/mern-auth` |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key` |

## Error Handling

All endpoints return consistent error responses:

- **400** - Bad Request (validation errors)
- **401** - Unauthorized (invalid credentials/token)
- **404** - Not Found
- **500** - Internal Server Error

## Testing

You can test the API using:
- Postman
- cURL
- Thunder Client (VS Code extension)
- REST Client (VS Code extension)

## License

ISC

