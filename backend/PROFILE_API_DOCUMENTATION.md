# 📋 User Profile API Documentation

Complete documentation for the User Profile backend module.

---

## 📁 File Structure

```
backend/
├── controllers/
│   └── profileController.js      # Profile business logic
├── middleware/
│   ├── authMiddleware.js         # JWT authentication (existing)
│   └── upload.js                 # Multer file upload configuration
├── models/
│   ├── User.js                   # User model (existing)
│   └── UserProfile.js            # UserProfile model (new)
├── routes/
│   ├── authRoutes.js             # Auth routes (existing)
│   └── profileRoutes.js          # Profile routes (new)
├── uploads/
│   └── profile/                  # Avatar upload directory
└── server.js                     # Main server file (updated)
```

---

## 🗄️ UserProfile Model

### Schema Fields:

```javascript
{
  userId: ObjectId (ref: 'User', required, unique),
  xp: Number (default: 0, min: 0),
  medals: [String] (default: []),
  bio: String (default: '', maxlength: 500),
  avatar: String (default: null),
  preferences: {
    theme: String (enum: ['light', 'dark', 'auto'], default: 'auto'),
    notifications: Boolean (default: true),
    language: String (default: 'en')
  },
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Features:
- ✅ Auto-creates profile on first access
- ✅ Populates user data from User model
- ✅ Indexed for fast queries
- ✅ Timestamps enabled

---

## 🔌 API Endpoints

### Base URL: `/api/profile`

All endpoints require **JWT authentication** via `Authorization: Bearer <token>` header.

---

### 1️⃣ **GET /api/profile/me**

Get current user's profile (based on JWT token).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "_id": "65abc123...",
    "userId": {
      "_id": "65abc456...",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "xp": 150,
    "medals": ["First Login", "Quiz Master"],
    "bio": "I love learning!",
    "avatar": "/uploads/profile/avatar-123.jpg",
    "preferences": {
      "theme": "dark",
      "notifications": true,
      "language": "en"
    },
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-16T12:30:00.000Z"
  }
}
```

---

### 2️⃣ **GET /api/profile/:userId**

Get any user's profile by userId.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**URL Parameters:**
- `userId` - MongoDB ObjectId of the user

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": { ... }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Profile not found"
}
```

---

### 3️⃣ **PUT /api/profile/update**

Update user profile (bio, avatar, preferences).

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "bio": "Updated bio text here",
  "avatar": "/uploads/profile/new-avatar.jpg",
  "preferences": {
    "theme": "light",
    "notifications": false,
    "language": "es"
  }
}
```

**Notes:**
- All fields are optional
- Partial updates supported (only send fields you want to update)
- Theme must be: `light`, `dark`, or `auto`
- Creates profile if doesn't exist

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { ... }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Invalid theme. Must be light, dark, or auto"
}
```

---

### 4️⃣ **PATCH /api/profile/xp**

Add XP to user profile.

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 50
}
```

**Notes:**
- Amount must be a positive number
- XP is cumulative (adds to existing XP)
- Creates profile if doesn't exist

**Success Response (200):**
```json
{
  "success": true,
  "message": "Added 50 XP successfully",
  "data": {
    "currentXP": 200,
    "addedXP": 50
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "XP amount cannot be negative"
}
```

---

### 5️⃣ **PATCH /api/profile/medals**

Add or remove medals from user profile.

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body (Add Medal):**
```json
{
  "action": "add",
  "medal": "Quiz Master"
}
```

**Request Body (Remove Medal):**
```json
{
  "action": "remove",
  "medal": "First Login"
}
```

**Notes:**
- Action must be: `add` or `remove`
- Cannot add duplicate medals
- Creates profile if doesn't exist

**Success Response (200) - Add:**
```json
{
  "success": true,
  "message": "Medal added successfully",
  "data": {
    "medals": ["First Login", "Quiz Master", "Early Bird"]
  }
}
```

**Success Response (200) - Remove:**
```json
{
  "success": true,
  "message": "Medal removed successfully",
  "data": {
    "medals": ["Quiz Master", "Early Bird"]
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Medal already exists"
}
```

---

### 6️⃣ **POST /api/profile/avatar**

Upload profile avatar image.

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `avatar` - Image file (JPEG, PNG, GIF, WebP)

**File Restrictions:**
- Max size: 5MB
- Allowed formats: JPEG, PNG, GIF, WebP
- Files stored in: `/uploads/profile/`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Avatar uploaded successfully",
  "data": {
    "avatar": "/uploads/profile/65abc123-1234567890-avatar.jpg"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Please upload an image file"
}
```

---

## 🧪 Testing the API

### Using VS Code REST Client:

1. Open `test-profile-api.http`
2. Login to get JWT token
3. Replace `{{token}}` with your actual token
4. Click "Send Request" above each endpoint

### Using curl:

**Get Profile:**
```bash
curl -X GET http://localhost:5000/api/profile/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Update Profile:**
```bash
curl -X PUT http://localhost:5000/api/profile/update \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"bio":"New bio","preferences":{"theme":"dark"}}'
```

**Add XP:**
```bash
curl -X PATCH http://localhost:5000/api/profile/xp \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount":100}'
```

**Add Medal:**
```bash
curl -X PATCH http://localhost:5000/api/profile/medals \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"add","medal":"Quick Learner"}'
```

**Upload Avatar:**
```bash
curl -X POST http://localhost:5000/api/profile/avatar \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "avatar=@/path/to/image.jpg"
```

---

## 🔐 Authentication

All profile endpoints require JWT authentication:

1. **Login/Signup** to get JWT token
2. **Include token** in Authorization header:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. Token is validated by `protect` middleware
4. User ID extracted from token and attached to `req.user`

---

## 📊 Example User Flow

### 1. User Logs In
```javascript
POST /api/auth/login
{ "email": "john@example.com", "password": "pass123" }

// Response includes token
{ "token": "eyJhbGc...", "user": {...} }
```

### 2. Get Profile (Auto-Creates if New)
```javascript
GET /api/profile/me
Authorization: Bearer eyJhbGc...

// Profile created automatically if doesn't exist
```

### 3. Update Bio and Preferences
```javascript
PUT /api/profile/update
{
  "bio": "Full-stack developer",
  "preferences": { "theme": "dark" }
}
```

### 4. Award XP for Activity
```javascript
PATCH /api/profile/xp
{ "amount": 50 }

// XP: 0 → 50
```

### 5. Earn Medal
```javascript
PATCH /api/profile/medals
{ "action": "add", "medal": "First Quiz Completed" }
```

### 6. Upload Avatar
```javascript
POST /api/profile/avatar
FormData: avatar = image.jpg

// Avatar URL: /uploads/profile/65abc-123-image.jpg
```

---

## 🛠️ Installation & Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

This installs `multer` for file uploads (added to package.json).

### 2. Start Server
```bash
npm run dev
```

### 3. Verify Routes
Server logs should show:
```
✅ MongoDB connected successfully
🚀 Server is running on port 5000
```

### 4. Test Endpoints
Use `test-profile-api.http` or Postman to test all endpoints.

---

## 📝 Response Format

All endpoints follow consistent format:

**Success:**
```json
{
  "success": true,
  "message": "Operation description",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (no/invalid token)
- `404` - Not Found
- `500` - Server Error

---

## 🔒 Security Features

- ✅ JWT authentication on all routes
- ✅ File type validation (images only)
- ✅ File size limit (5MB)
- ✅ Unique filenames (prevent overwrites)
- ✅ User can only modify their own profile
- ✅ Input validation on all fields

---

## 📁 Uploaded Files

- **Location:** `/backend/uploads/profile/`
- **Access:** `http://localhost:5000/uploads/profile/filename.jpg`
- **Format:** `{userId}-{timestamp}-{random}.{ext}`
- **Example:** `65abc123-1705320000-987654321.jpg`

---

## 🧩 Integration with Frontend

### Get Profile:
```javascript
const response = await fetch('http://localhost:5000/api/profile/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
const data = await response.json();
```

### Update Profile:
```javascript
const response = await fetch('http://localhost:5000/api/profile/update', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    bio: 'New bio',
    preferences: { theme: 'dark' }
  })
});
```

### Upload Avatar:
```javascript
const formData = new FormData();
formData.append('avatar', fileInput.files[0]);

const response = await fetch('http://localhost:5000/api/profile/avatar', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});
```

---

## ✅ Features Checklist

- [x] UserProfile model with all required fields
- [x] JWT authentication on all routes
- [x] Get profile (by ID and current user)
- [x] Update profile (bio, avatar, preferences)
- [x] Add XP functionality
- [x] Add/remove medals
- [x] Avatar upload with multer
- [x] File validation (type, size)
- [x] Auto-create profile on first access
- [x] Populate user data from User model
- [x] Consistent error handling
- [x] Clean JSON responses
- [x] Static file serving for uploads
- [x] Integration with existing auth system

---

## 🆘 Troubleshooting

**Issue: "Profile not found"**
- Profile is auto-created on first access to `/api/profile/me`
- Use `/api/profile/me` instead of `/api/profile/:userId` for first access

**Issue: "Avatar upload fails"**
- Check file size (max 5MB)
- Check file type (must be image)
- Verify `uploads/profile/` directory exists

**Issue: "Unauthorized"**
- Check JWT token is valid
- Include `Authorization: Bearer <token>` header
- Token expires after 7 days

---

Need help? Check the test file `test-profile-api.http` for working examples!

