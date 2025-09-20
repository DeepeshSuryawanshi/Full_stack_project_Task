# Authentication & Authorization System

This document explains how the authentication and authorization system works in your MERN project.

## Overview

The authentication system provides:
- JWT-based authentication
- Route protection middleware
- User registration and login
- Profile management
- Token validation and error handling

## Middleware Functions

### `authenticateToken`
Validates JWT tokens and protects routes requiring authentication.

**Usage:**
```typescript
router.post('/protected-route', authenticateToken, controllerFunction);
```

**Features:**
- Verifies JWT token from Authorization header
- Checks if user still exists in database
- Handles token expiration and invalid tokens
- Skips authentication for login/register routes

### `optionalAuth`
Provides optional authentication - allows access with or without token.

**Usage:**
```typescript
router.get('/public-route', optionalAuth, controllerFunction);
```

**Features:**
- Continues without authentication if no token provided
- Sets req.user if valid token is provided
- Ignores invalid tokens (doesn't block access)

### `requireAdmin`
Restricts access to admin users only (you need to implement admin logic).

### `requireOwnershipOrAdmin`
Allows access if user owns the resource or is an admin.

## Protected Routes

### Categories API
- **GET /categories** - Public (uses optionalAuth)
- **POST /categories** - Protected (requires authentication)
- **PUT /categories/:categoryId** - Protected (requires authentication)
- **DELETE /categories/:categoryId** - Protected (requires authentication)

### Services API
- **GET /category/:categoryId/services** - Public (uses optionalAuth)
- **POST /category/:categoryId/service** - Protected (requires authentication)
- **PUT /category/:categoryId/service/:serviceId** - Protected (requires authentication)
- **DELETE /category/:categoryId/service/:serviceId** - Protected (requires authentication)

### User API
- **POST /user/register** - Public
- **POST /user/login** - Public
- **GET /user/** - Protected (get all users)
- **GET /user/profile** - Protected (get current user profile)
- **PUT /user/profile** - Protected (update current user profile)
- **DELETE /user/profile** - Protected (delete current user account)

## Authentication Flow

### 1. User Registration
```bash
POST /user/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username"
  }
}
```

### 2. User Login
```bash
POST /user/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "status": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Using Protected Routes
Include the token in the Authorization header:

```bash
GET /user/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Token Information

- **Algorithm:** HS256
- **Expiration:** 24 hours
- **Payload includes:**
  - `id` - User ID
  - `email` - User email
  - `username` - Username

## Error Responses

### Authentication Errors

**No Token Provided (401):**
```json
{
  "error": "Access token required",
  "message": "No token provided"
}
```

**Token Expired (401):**
```json
{
  "error": "Token expired",
  "message": "Please login again"
}
```

**Invalid Token (403):**
```json
{
  "error": "Invalid token",
  "message": "Token verification failed"
}
```

**User Not Found (401):**
```json
{
  "error": "Invalid token",
  "message": "User not found"
}
```

## Request Headers Format

For protected routes, include the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Security Features

1. **Password Hashing:** Uses bcrypt with salt rounds of 12
2. **JWT Security:** Uses environment variable for secret key
3. **Token Expiration:** 24-hour token lifetime
4. **Database Verification:** Checks if user still exists on each request
5. **Input Validation:** Email format and password strength validation
6. **Error Handling:** Comprehensive error messages and status codes

## Environment Variables Required

Make sure these are set in your `.env` file:

```env
TOKEN_JWT_SECRET=your_secret_key_here
DATABASE_URL=your_database_url_here
PORT=your_port_number
PULSE_API_KEY=your_pulse_api_key
```

## Example Usage in Controllers

Your controllers automatically receive user information when using protected routes:

```typescript
const someProtectedController = async (req: Request, res: Response) => {
  // req.user contains the authenticated user data
  const userId = req.user.id;
  const userEmail = req.user.email;
  
  // Your controller logic here
};
```

## Frontend Integration

### Login and Store Token
```javascript
const login = async (email, password) => {
  const response = await fetch('/user/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  
  if (data.token) {
    // Store token in localStorage or secure storage
    localStorage.setItem('authToken', data.token);
  }
  
  return data;
};
```

### Use Token in Requests
```javascript
const makeAuthenticatedRequest = async (url, options = {}) => {
  const token = localStorage.getItem('authToken');
  
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
};
```

This authentication system provides a secure foundation for your MERN application with proper error handling and flexible middleware options.