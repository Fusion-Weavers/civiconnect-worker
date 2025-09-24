# Worker Login Testing Guide

## Test Account Details

Based on the Firebase screenshot, here's a test worker account:

### Employee ID: `WB_KOL_PW_001`
- **Name**: Arjun Das
- **Email**: arjun.das@civiconnect.gov.in
- **Department**: Public Works
- **Position**: Field Technician
- **Phone**: +91-9876540101
- **District ID**: WB_kolkata
- **State ID**: WB_admin
- **Password**: Worker@123 or worker123

## How to Test Login

1. **Using Employee ID**:
   - Enter: `WB_KOL_PW_001`
   - Password: `Worker@123`

2. **Using Email**:
   - Enter: `arjun.das@civiconnect.gov.in`
   - Password: `Worker@123`

## Firebase Security Rules

Make sure to deploy the firestore.rules file to Firebase:

```bash
firebase deploy --only firestore:rules
```

## Fixes Applied

1. **Login Field Support**: Updated login to accept both Employee ID and Email
2. **Firebase Query**: Added support for querying by both document ID (employeeId) and email field
3. **Permission Issues**: Created firestore.rules with proper read/write permissions
4. **Date Handling**: Fixed Firestore Timestamp conversion issues
5. **Validation**: Updated form validation to handle both email and employee ID formats

## Employee ID Format

The app now validates Employee ID format: `XX_XXX_XX_NNN`
- Example: `WB_KOL_PW_001`
- WB: State code
- KOL: District code  
- PW: Department code
- 001: Employee number

## Troubleshooting

If you still get permission errors:

1. Make sure Firebase project has the correct rules deployed
2. Check that the worker document exists in Firestore
3. Verify the `isVerified` field is set to `true`
4. Ensure Firebase project ID matches in the config

## Test Data Structure

Your worker document should look like:
```json
{
  "name": "Arjun Das",
  "email": "arjun.das@civiconnect.gov.in",
  "department": "Public Works",
  "position": "Field Technician",
  "phone": "+91-9876540101",
  "districtId": "WB_kolkata",
  "stateId": "WB_admin",
  "isVerified": true,
  "currentStatus": "available",
  "activeTasksCount": 0,
  "completedTasksCount": 0,
  "averageCompletionTime": 0,
  "lastActivity": "2025-09-23T16:30:00.000Z",
  "createdAt": "2024-03-19T15:30:00.000Z"
}
```