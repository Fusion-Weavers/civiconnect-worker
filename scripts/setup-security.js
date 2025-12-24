#!/usr/bin/env node

/**
 * Security Setup Script
 * 
 * This script helps set up the environment for secure development.
 * Run this after cloning the repository.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ENV_FILE = path.join(__dirname, '..', '.env');
const ENV_EXAMPLE = path.join(__dirname, '..', '.env.example');

console.log('🔒 CiviConnect Worker Security Setup\n');

// Check if .env already exists
if (fs.existsSync(ENV_FILE)) {
  console.log('⚠️  .env file already exists!');
  rl.question('Do you want to overwrite it? (yes/no): ', (answer) => {
    if (answer.toLowerCase() === 'yes') {
      setupEnvironment();
    } else {
      console.log('✅ Keeping existing .env file');
      rl.close();
    }
  });
} else {
  setupEnvironment();
}

function setupEnvironment() {
  console.log('\n📝 Setting up environment variables...\n');
  
  // Copy .env.example to .env
  if (fs.existsSync(ENV_EXAMPLE)) {
    fs.copyFileSync(ENV_EXAMPLE, ENV_FILE);
    console.log('✅ Created .env file from template');
  } else {
    console.log('⚠️  .env.example not found, creating basic .env');
    createBasicEnv();
  }
  
  console.log('\n⚠️  IMPORTANT: Edit .env and add your actual API keys!');
  console.log('   The file is located at: ' + ENV_FILE);
  console.log('\n🔐 Security Reminders:');
  console.log('   1. Never commit .env to Git');
  console.log('   2. Rotate any API keys that were previously exposed');
  console.log('   3. Set up API restrictions in Firebase/Google Console');
  console.log('   4. Read SECURITY.md for complete security guidelines');
  console.log('\n✅ Setup complete! Edit .env with your keys and run: npm start\n');
  
  rl.close();
}

function createBasicEnv() {
  const basicEnv = `# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Google Services
EXPO_PUBLIC_GOOGLE_API_KEY=your_google_api_key_here
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_maps_api_key_here
`;
  
  fs.writeFileSync(ENV_FILE, basicEnv);
}
