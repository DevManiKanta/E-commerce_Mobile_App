# Authentication Implementation Guide

## Overview
Complete OTP-based authentication system with phone number verification. Professional UI with proper error handling and user feedback.

## Features Implemented

### 1. Auth Screen (`app/auth.jsx`)
- **Two-step authentication flow**:
  1. Enter phone number → Send OTP
  2. Enter OTP → Verify & Login

- **Phone Number Step**:
  - 10-digit phone number input
  - Country code (+91) display
  - Send OTP button
  - Helper text and validation

- **OTP Step**:
  - 4-8 digit OTP input
  - Change number option
  - Verify & Login button
  - Resend OTP button
  - Phone number display

- **Professional Features**:
  - Loading states with spinners
  - Error handling with toast notifications
  - Input validation
  - Disabled states during loading
  - Smooth transitions between steps
  - Back navigation

### 2. Auth Context (`contexts/AuthContext.jsx`)
- **OTP APIs**:
  - `sendOtp(phone)` - Send OTP to phone number
  - `verifyLoginOtp(phone, otp)` - Verify OTP and login

- **State Management**:
  - User data storage
  - Token management
  - Login/logout functionality
  - Onboarding state

- **Persistent Storage**:
  - AsyncStorage for user data
  - AsyncStorage for auth token
  - AsyncStorage for onboarding flag

## API Endpoints

### Send OTP
```
POST https://api-hamsini.easybizcart.com/public/api/auth/send-otp

Payload:
{
  "identifier": "9876543210"
}

Response:
{
  "status": true,
  "message": "OTP sent successfully"
}
```

### Verify OTP
```
POST https://api-hamsini.easybizcart.com/public/api/auth/verify-login-otp

Payload:
{
  "identifier": "9876543210",
  "otp": "123456"
}

Response:
{
  "status": true,
  "message": "Login successful",
  "user": {
    "id": "1",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Authentication Flow

```
User Opens App
    ↓
Check if onboarding seen
    ↓
If not → Show Onboarding
    ↓
If yes → Check if logged in
    ↓
If logged in → Show Home
    ↓
If not logged in → Show Auth Screen
    ↓
User enters phone number
    ↓
Click "Send OTP"
    ↓
API sends OTP to phone
    ↓
User enters OTP
    ↓
Click "Verify & Login"
    ↓
API verifies OTP
    ↓
If success → Save user & token → Redirect to Home
    ↓
If failed → Show error → Allow retry
```

## Error Handling

### Validation Errors
- **Invalid Phone**: "Enter a valid 10-digit mobile number."
- **Invalid OTP**: "Enter the OTP you received (4-8 digits)."

### API Errors
- **Send OTP Failed**: "Unable to send OTP. Please try again."
- **Verify OTP Failed**: "Incorrect OTP. Please try again."
- **Network Error**: Shows error message from API

### User Experience
- Toast notifications for all errors
- Specific error messages
- Retry options
- Loading states during API calls
- Disabled buttons during loading

## UI Components

### Phone Number Step
- Logo circle with phone icon
- Title: "Sign In with OTP"
- Subtitle: "Enter your mobile number to receive an OTP"
- Phone input with +91 country code
- Helper text
- Send OTP button
- Info section with security badges
- Terms & conditions

### OTP Step
- Same header
- OTP input field
- "Change Number" link
- Phone number display
- Helper text
- Verify & Login button
- Resend OTP button
- Info section
- Terms & conditions

## Security Features

✅ **Secure Communication**
- HTTPS API calls
- Token-based authentication
- Secure token storage

✅ **Input Validation**
- Phone number format validation
- OTP length validation
- Required field validation

✅ **Error Handling**
- No sensitive data in error messages
- Proper error logging
- User-friendly error messages

✅ **State Management**
- Secure token storage
- User data persistence
- Logout clears all data

## Data Storage

### AsyncStorage Keys
- `user` - User object (JSON)
- `auth_token` - Authentication token
- `hasSeenOnboarding` - Onboarding flag

### User Object
```json
{
  "id": "1",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210"
}
```

## Navigation

### From Auth Screen
- Back button → Previous screen
- After successful login → Redirect to `/(tabs)` (home)

### From Other Screens
- Sign In button → `/auth`
- Logout → `/auth`

## Testing Checklist

- [ ] Send OTP with valid phone number
- [ ] Send OTP with invalid phone number
- [ ] Verify OTP with correct code
- [ ] Verify OTP with incorrect code
- [ ] Resend OTP functionality
- [ ] Change number functionality
- [ ] Loading states
- [ ] Error messages
- [ ] Token storage
- [ ] User data persistence
- [ ] Logout functionality
- [ ] Navigation after login
- [ ] Network error handling
- [ ] Input validation

## Production Checklist

- [ ] Verify API endpoints are correct
- [ ] Test with real phone numbers
- [ ] Test OTP delivery
- [ ] Verify token expiration handling
- [ ] Test logout functionality
- [ ] Verify data persistence
- [ ] Test error scenarios
- [ ] Verify security measures
- [ ] Test on different devices
- [ ] Test network failures
- [ ] Verify user experience
- [ ] Test accessibility

## Future Enhancements

1. **Biometric Login** - Add fingerprint/face recognition
2. **Social Login** - Google, Facebook, Apple login
3. **Email Login** - Alternative email-based authentication
4. **Password Reset** - Forgot password functionality
5. **Two-Factor Authentication** - Additional security layer
6. **Session Management** - Handle token expiration
7. **Login History** - Track login attempts
8. **Device Management** - Manage logged-in devices
9. **Account Recovery** - Account recovery options
10. **Rate Limiting** - Prevent OTP brute force

## Code Quality

- ✅ Proper error handling
- ✅ Loading states
- ✅ Input validation
- ✅ User feedback (toasts)
- ✅ Responsive design
- ✅ Accessibility considerations
- ✅ Performance optimized
- ✅ Clean code structure
- ✅ Proper state management
- ✅ Secure data handling

## Integration Points

### AuthContext Methods
```javascript
// Send OTP
const response = await sendOtp(phoneNumber);

// Verify OTP
const response = await verifyLoginOtp(phoneNumber, otp);

// Logout
logout();

// Check login status
if (isLoggedIn) {
  // User is logged in
}

// Get user data
const user = useAuth().user;

// Get auth token
const token = useAuth().token;
```

### Usage in Components
```javascript
import { useAuth } from '@/contexts/AuthContext';

export default function MyComponent() {
  const { isLoggedIn, user, token, logout } = useAuth();

  if (!isLoggedIn) {
    return <Text>Please login</Text>;
  }

  return <Text>Welcome {user.name}</Text>;
}
```

## Troubleshooting

### OTP Not Received
- Check phone number format
- Verify SMS service is working
- Check network connectivity
- Try resending OTP

### Login Not Working
- Verify API endpoints
- Check network connectivity
- Verify OTP is correct
- Check token storage

### User Data Not Persisting
- Check AsyncStorage permissions
- Verify data is being saved
- Check device storage space
- Clear app cache if needed
