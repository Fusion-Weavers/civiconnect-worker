# 🔒 Security Guide for CiviConnect Worker App

## Overview
This document outlines security best practices and current security status of the application.

---

## ✅ Security Fixes Implemented

### 1. **API Keys & Secrets Management**
- ✅ All hardcoded API keys removed from source code
- ✅ Environment variables implemented for all sensitive data
- ✅ `.env.example` template created for team reference
- ✅ Secure configuration module created at `lib/config.ts`

### 2. **Files Secured**
- ✅ `lib/firebase.ts` - Firebase configuration now uses environment variables
- ✅ `components/AudioRecorder.tsx` - Google API key now from environment
- ✅ `.gitignore` updated to prevent committing sensitive files

### 3. **Gitignore Enhanced**
The following sensitive files are now ignored:
- All `.env` files (including development, production, test variants)
- `google-services.json` 
- `GoogleService-Info.plist`
- Firebase service account keys
- API keys and certificates

---

## 🚨 Critical Security Vulnerabilities

### React Server Components (Dependabot Alerts #8, #9, #10)

**Status:** ⚠️ Requires Action

**Issue:** The dependency `jest-expo@53.0.9` includes `react-server-dom-webpack@19.0.0` which has three critical vulnerabilities:

1. **CVE-2025-XXXXX** - Remote Code Execution (RCE) - Severity: 10.0/10 (Critical)
2. **CVE-2025-XXXXX** - Denial of Service - Severity: 7.5/10 (High)  
3. **CVE-2025-XXXXX** - Source Code Exposure - Severity: 5.3/10 (Moderate)

**Solution Required:**
```bash
# Option 1: Wait for jest-expo to update dependencies
# Option 2: Add package resolution override
npm install --save-dev jest-expo@latest

# Or force resolution in package.json:
"overrides": {
  "react-server-dom-webpack": "^19.0.3"
}
```

**Affected Versions:** >= 19.0.0, < 19.0.2  
**Fixed Version:** 19.0.3 or higher

---

## 📋 Environment Variables Setup

### Required Steps for All Developers:

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your actual API keys in `.env`:**
   ```bash
   EXPO_PUBLIC_FIREBASE_API_KEY=your_actual_key_here
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   # ... etc
   ```

3. **Never commit `.env` to version control**
   - The file is already in `.gitignore`
   - Always verify before committing: `git status`

### Environment Variables Reference:

| Variable | Required | Purpose |
|----------|----------|---------|
| `EXPO_PUBLIC_FIREBASE_API_KEY` | ✅ Yes | Firebase Web API Key |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` | ✅ Yes | Firebase Authentication Domain |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID` | ✅ Yes | Firebase Project ID |
| `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` | ✅ Yes | Firebase Storage Bucket |
| `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | ✅ Yes | Firebase Cloud Messaging ID |
| `EXPO_PUBLIC_FIREBASE_APP_ID` | ✅ Yes | Firebase App ID |
| `EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID` | ⚠️ Optional | Google Analytics ID |
| `EXPO_PUBLIC_GOOGLE_API_KEY` | ✅ Yes | Google Services API Key |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | ⚠️ Optional | Google Maps API Key |

---

## 🔐 Security Best Practices

### For Developers:

1. **Never commit secrets to Git:**
   - Use `.env` files for local development
   - Use secure CI/CD secrets for deployment
   - Always review changes before committing

2. **Rotate compromised keys immediately:**
   - If any key is accidentally committed, rotate it immediately in Firebase/Google Console
   - Update all team members with new keys

3. **API Key Restrictions:**
   - **Firebase:** Configure application restrictions in Firebase Console
   - **Google APIs:** Set up API key restrictions (HTTP referrers, IP addresses, etc.)
   - **Android:** Restrict to app package name and SHA-1 fingerprint

4. **Regular Security Audits:**
   ```bash
   # Check for security vulnerabilities
   npm audit
   
   # Fix automatic vulnerabilities
   npm audit fix
   
   # Review and fix remaining issues
   npm audit fix --force  # Use with caution
   ```

### For Production Deployment:

1. **Use Environment-Specific Configs:**
   - Development: `.env.development`
   - Staging: `.env.staging`
   - Production: `.env.production`

2. **Expo EAS Secrets:**
   ```bash
   # Set secrets for EAS Build
   eas secret:create --scope project --name FIREBASE_API_KEY --value "your_key"
   ```

3. **Configure app.json for EAS:**
   ```json
   {
     "expo": {
       "extra": {
         "EXPO_PUBLIC_FIREBASE_API_KEY": "${FIREBASE_API_KEY}"
       }
     }
   }
   ```

---

## 🔍 How to Check for Exposed Secrets

```bash
# Search for potential secrets in committed files
git log -p | grep -i "api_key\|apikey\|secret\|password" 

# Check current files for hardcoded secrets
grep -r "AIza" . --exclude-dir=node_modules

# Use git-secrets tool (recommended)
git secrets --scan
```

---

## 🚀 Immediate Action Items

### HIGH PRIORITY:
1. ⚠️ **Rotate all API keys that were previously committed to the repository**
   - Firebase API keys
   - Google API keys (found in AudioRecorder.tsx)
   
2. ⚠️ **Update jest-expo or override react-server-dom-webpack version**
   ```bash
   npm install --save-dev jest-expo@latest
   ```

3. ⚠️ **Remove `app/google-services.json` from Git history if it contains real credentials**
   ```bash
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch app/google-services.json" \
     --prune-empty --tag-name-filter cat -- --all
   ```

### MEDIUM PRIORITY:
1. Set up API key restrictions in Firebase Console
2. Enable Firebase App Check for additional security
3. Implement rate limiting for API calls
4. Set up monitoring and alerts for suspicious activity

---

## 📞 Security Incident Response

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. Contact the security team immediately
3. Follow the incident response procedure
4. Document the incident and resolution

---

## 📚 Additional Resources

- [Firebase Security Rules](https://firebase.google.com/docs/rules)
- [Expo Environment Variables](https://docs.expo.dev/guides/environment-variables/)
- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)
- [React Native Security](https://reactnative.dev/docs/security)

---

**Last Updated:** December 24, 2025  
**Security Review Date:** December 24, 2025  
**Next Review:** January 24, 2026
