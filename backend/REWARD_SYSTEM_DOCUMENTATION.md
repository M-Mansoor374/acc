# User Reward System - Backend Documentation

## Overview
Complete backend implementation for the User Reward System with MongoDB integration, following the existing backend architecture.

## Models

### 1. Reward Model (`models/Reward.js`)
Stores all reward types (redeemable items).

**Schema:**
- `title` (String, required) - Reward title
- `description`description` (String) - Reward description
- `category` (String, enum) - referral, quiz, upload, manual, other
- `pointsRequired` (Number) - Points needed to redeem (null = not redeemable)

### 2. UserReward Model (`models/UserReward.js`)
Tracks reward history - both earned and redeemed.

**Schema:**
- `userId` (ObjectId, required) - Reference to User
- `rewardId` (ObjectId, nullable) - Reference to Reward (null for manual/auto rewards)
- `type` (String, enum) - "earn" or "redeem"
- `points` (Number, required) - Points amount (positive for earn, negative for redeem)
- `status` (String, enum) - completed, pending, rejected
- `source` (String, enum) - referral, quiz, upload, admin-manual, redeem, other
- `title` (String, required) - Transaction title
- `description` (String) - Transaction description
- `category` (String) - Category of the reward
- `metadata` (Object) - Optional additional data

### 3. UserPoints Model (`models/UserPoints.js`)
Stores total points for each user.

**Schema:**
- `userId` (ObjectId, required, unique) - Reference to User
- `totalPoints` (Number, default: 0) - Total accumulated points

## API Endpoints

### 1. Get User Total Points
```
GET /api/rewards/user/:userId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalPoints": 1200,
    "userId": "user_id_here"
  }
}
```

### 2. Get User Reward History
```
GET /api/rewards/history/:userId?page=1&limit=50&category=quiz&source=quiz&type=earn
```

**Query Parameters:**
- `page` (default: 1) - Page number
- `limit` (default: 50) - Items per page
- `category` (optional) - Filter by category
- `source` (optional) - Filter by source
- `type` (optional) - Filter by type (earn/redeem)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "transaction_id",
      "userId": "user_id",
      "type": "earn",
      "points": 100,
      "pointsEarned": 100,
      "status": "completed",
      "source": "quiz",
      "category": "quiz",
      "title": "Quiz Completion Reward",
      "description": "Points earned for completing a quiz",
      "dateEarned": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 25,
    "pages": 1
  }
}
```

### 3. Get Redeemable Rewards
```
GET /api/rewards/redeemable?category=other
```

**Query Parameters:**
- `category` (optional) - Filter by category

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "reward_id",
      "title": "Premium Study Guide",
      "description": "Access to exclusive premium study materials",
      "category": "other",
      "requiredPoints": 500,
      "points": 500
    }
  ]
}
```

### 4. Redeem Reward
```
POST /api/rewards/redeem/:rewardId
Body: {
  "userId": "user_id_here"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Successfully redeemed \"Premium Study Guide\"",
  "data": {
    "reward": {
      "_id": "reward_id",
      "title": "Premium Study Guide",
      "description": "...",
      "category": "other",
      "pointsRequired": 500
    },
    "remainingPoints": 700,
    "transaction": { ... }
  }
}
```

**Response (Insufficient Points):**
```json
{
  "success": false,
  "message": "Insufficient points. You have 300 points, but need 500 points."
}
```

### 5. Admin Manual Reward Assignment
```
POST /api/rewards/manual
Body: {
  "userId": "user_id_here",
  "points": 100,
  "title": "Bonus Points",
  "source": "admin-manual",
  "description": "Bonus points for participation",
  "category": "manual",
  "metadata": {}
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully awarded 100 points to user",
  "data": {
    "totalPoints": 1300,
    "transaction": { ... }
  }
}
```

## Test Endpoints

### Add Test Points
```
POST /api/rewards/test/addpoints
Body: {
  "userId": "user_id_here",
  "points": 100,
  "source": "test",
  "title": "Test Reward"
}
```

### Reset User Points
```
POST /api/rewards/test/reset
Body: {
  "userId": "user_id_here"
}
```

## Service Functions

### awardPoints(userId, points, source, metadata)
Generic helper function for awarding points.

**Parameters:**
- `userId` (String) - User ID
- `points` (Number) - Points to award
- `source` (String) - Source of reward
- `metadata` (Object) - Optional metadata (title, description, category, rewardId, etc.)

**Returns:** Promise with success status and updated total points

### Auto-Reward Functions

#### awardReferralPoints(userId, metadata)
Awards points for referrals (default: 100 points)

#### awardUploadPoints(userId, metadata)
Awards points for document uploads (default: 50 points)

#### awardQuizPoints(userId, metadata)
Awards points for quiz completion (default: 25 points, or calculated based on score)

**Usage Example:**
```javascript
const { awardQuizPoints } = require('./services/rewardService');

// After quiz completion
await awardQuizPoints(userId, {
  quizId: 'quiz_123',
  score: 85,
  title: 'Quiz Master',
  description: 'Completed Advanced Math Quiz'
});
```

## Setup Instructions

### 1. Environment Variables
Ensure your `.env` file has:
```
MONGODB_URI=mongodb://localhost:27017/mern-auth
JWT_SECRET=your_jwt_secret
PORT=5001
```

### 2. Seed Default Rewards
Run the seed script to populate default redeemable rewards:
```bash
node backend/scripts/seedRewards.js
```

### 3. Start Server
```bash
npm start
# or
node backend/server.js
```

## Integration Examples

### Award Points After Quiz Completion
```javascript
const { awardQuizPoints } = require('./services/rewardService');

// In your quiz controller
const completeQuiz = async (req, res) => {
  const { userId } = req.user;
  const { quizId, score } = req.body;
  
  // Award points
  await awardQuizPoints(userId, {
    quizId,
    score,
    title: 'Quiz Completed',
    description: `Scored ${score}% on quiz`
  });
  
  // Continue with quiz completion logic...
};
```

### Award Points After Document Upload
```javascript
const { awardUploadPoints } = require('./services/rewardService');

// In your upload controller
const uploadDocument = async (req, res) => {
  const { userId } = req.user;
  const { documentType, fileName } = req.body;
  
  // Award points
  await awardUploadPoints(userId, {
    documentType,
    fileName,
    title: 'Document Uploaded',
    description: `Uploaded ${documentType} document`
  });
  
  // Continue with upload logic...
};
```

## MongoDB Collections

The system creates the following collections in MongoDB:
- `rewards` - All reward types
- `userrewards` - Reward transaction history
- `userpoints` - User point totals

## Error Handling

All endpoints use `asyncHandler` middleware for consistent error handling. Errors are returned in the format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

## Notes

- UserPoints document is auto-created if it doesn't exist when fetching points
- Points cannot go below 0 (validated in deductPoints)
- All timestamps are automatically managed by Mongoose
- The system supports pagination for reward history
- Test endpoints are available for development/testing purposes

