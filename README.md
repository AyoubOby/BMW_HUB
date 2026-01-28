# SecureAuth System - Complete Setup

## Files Overview

### 1. **index.html** - Welcome Landing Page
- Features: Hero section, feature cards, CTA buttons
- Links to Sign In and Sign Up
- No authentication required

### 2. **signin.html** - Sign In Page
- Login form with username/email and password
- Links to Sign Up and Forgot Password
- Demo credentials: `admin` / `Password123!`

### 3. **signup.html** - Sign Up Page  
- Registration form with validation
- Password strength checker
- Real-time validation for email and username
- Stores user data in localStorage

### 4. **dashboard.html** - Protected Dashboard
- Only accessible after successful login
- Auto-redirects to Sign In if not authenticated
- Shows username and sign out button
- 10-minute session timeout

### 5. **style.css** - All Styling
- Welcome page styles
- Sign In/Sign Up form styles
- Dashboard styles
- Responsive design for all screen sizes

### 6. **auth.js** - Authentication Logic
- Handles Sign In / Sign Up / Sign Out
- Session management
- Password validation
- User storage in localStorage

## How to Use

### Flow:
1. Open `index.html` → Welcome page
2. Click "Get Started" or "Sign Up" → Go to signup.html
3. Create account with password requirements
4. Sign In with your credentials
5. Access dashboard.html
6. Click "Sign Out" to logout

### Test Credentials:
- Username: `admin`
- Password: `Password123!`

## Password Requirements
- At least 8 characters
- 1 uppercase letter (A-Z)
- 1 lowercase letter (a-z)
- 1 number (0-9)
- 1 special character (!@#$%^&*)

## Session Features
- 10 minute auto-logout on inactivity
- "Remember Me" option (7 days)
- Secure session management
