import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import User from './models/User.js';

let testServer;
let baseUrl;

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting Phase 3 InsureAssist Authentication Tests');
  console.log('====================================================\n');

  // Connect to live Atlas
  console.log('Connecting to MongoDB Atlas...');
  await connectDB();
  console.log('Connected to DB:', mongoose.connection.name);

  // Start test server on dynamic/ephemeral port
  await new Promise((resolve) => {
    testServer = app.listen(0, () => {
      const port = testServer.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      console.log(`Test Express server running at: ${baseUrl}\n`);
      resolve();
    });
  });

  const testEmail = `test.user.${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  const testMobile = '9876543210';
  let authCookie = '';

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Register a new user
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 1: Register a new user (POST /api/auth/register)');
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Rajesh Test Kumar',
        email: testEmail,
        mobileNumber: testMobile,
        password: testPassword,
        confirmPassword: testPassword,
        categoryInterest: 'both',
        hasExistingPolicy: 'yes',
      }),
    });

    const regData = await regRes.json();
    console.log(`Status: ${regRes.status} (Expected: 201)`);
    console.log('Success:', regData.success);
    console.log('Registered User:', regData.user);

    // Extract cookie from Set-Cookie header
    const rawCookie = regRes.headers.get('set-cookie');
    if (rawCookie) {
      authCookie = rawCookie.split(';')[0];
      console.log('Set-Cookie received with HttpOnly flag:', rawCookie.includes('HttpOnly'));
    }

    if (regRes.status !== 201 || !regData.success) {
      throw new Error(`Test 1 Failed: Status ${regRes.status}, message: ${regData.message}`);
    }
    console.log('✅ TEST 1 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 2 & 3: Verify user record and hashed password in MongoDB Atlas
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 2 & 3: Verify record persistence & password hashing in Atlas');
    const atlasUser = await User.findOne({ email: testEmail }).select('+password');
    console.log('Atlas User Found:', !!atlasUser);
    console.log('User Full Name in Atlas:', atlasUser.fullName);
    console.log('User Email in Atlas:', atlasUser.email);
    console.log('User Mobile in Atlas:', atlasUser.mobileNumber);
    console.log('Password starts with bcrypt salt prefix ($2a$ or $2b$):', /^\$2[ab]\$/.test(atlasUser.password));
    console.log('Password length of hash:', atlasUser.password.length);
    console.log('Plaintext password present in hash:', atlasUser.password.includes(testPassword));

    if (!atlasUser || !/^\$2[ab]\$/.test(atlasUser.password) || atlasUser.password.includes(testPassword)) {
      throw new Error('Test 2/3 Failed: Password hashing or persistence failed');
    }
    console.log('✅ TEST 2 & 3 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 4: Attempt duplicate email registration
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 4: Attempt duplicate email registration');
    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Another Person',
        email: testEmail.toUpperCase(), // Test case-insensitivity
        mobileNumber: '9123456789',
        password: 'AnotherPassword99',
        confirmPassword: 'AnotherPassword99',
      }),
    });
    const dupData = await dupRes.json();
    console.log(`Status: ${dupRes.status} (Expected: 400)`);
    console.log('Error message:', dupData.message);

    if (dupRes.status !== 400 || dupData.success !== false) {
      throw new Error('Test 4 Failed: Duplicate email was not rejected with 400');
    }
    console.log('✅ TEST 4 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 5: Attempt registration with invalid data
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 5: Attempt registration with invalid data');

    // 5a. Password mismatch
    const misRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Invalid User',
        email: 'invalid.user@example.com',
        mobileNumber: '9988776655',
        password: 'Password1',
        confirmPassword: 'Password2',
      }),
    });
    const misData = await misRes.json();
    console.log('5a (Mismatch) Status:', misRes.status, 'Message:', misData.message);

    // 5b. Invalid mobile number
    const badMobRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Invalid User',
        email: 'invalid.user2@example.com',
        mobileNumber: '12345', // invalid
        password: 'Password1',
        confirmPassword: 'Password1',
      }),
    });
    const badMobData = await badMobRes.json();
    console.log('5b (Bad Mobile) Status:', badMobRes.status, 'Message:', badMobData.message);

    if (misRes.status !== 400 || badMobRes.status !== 400) {
      throw new Error('Test 5 Failed: Validation failed to reject invalid data');
    }
    console.log('✅ TEST 5 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 6: Login using correct credentials
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 6: Login using correct credentials (POST /api/auth/login)');
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });
    const loginData = await loginRes.json();
    console.log(`Status: ${loginRes.status} (Expected: 200)`);
    console.log('Login Success:', loginData.success);
    console.log('User:', loginData.user);

    const loginCookieRaw = loginRes.headers.get('set-cookie');
    if (loginCookieRaw) {
      authCookie = loginCookieRaw.split(';')[0];
      console.log('Login set-cookie received with HttpOnly:', loginCookieRaw.includes('HttpOnly'));
    }

    if (loginRes.status !== 200 || !loginData.success) {
      throw new Error('Test 6 Failed: Valid credentials failed to log in');
    }
    console.log('✅ TEST 6 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 7: Login using incorrect credentials
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 7: Login using incorrect credentials');
    const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'WrongPassword999',
      }),
    });
    const badLoginData = await badLoginRes.json();
    console.log(`Status: ${badLoginRes.status} (Expected: 401)`);
    console.log('Message:', badLoginData.message);

    if (badLoginRes.status !== 401 || badLoginData.success !== false) {
      throw new Error('Test 7 Failed: Incorrect password did not return 401');
    }
    console.log('✅ TEST 7 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 8: Access /api/auth/me with a valid session
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 8: Access /api/auth/me with valid session cookie');
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Cookie': authCookie,
      },
    });
    const meData = await meRes.json();
    console.log(`Status: ${meRes.status} (Expected: 200)`);
    console.log('Profile retrieved:', meData.user);
    console.log('Password hash excluded:', meData.user && meData.user.password === undefined);

    if (meRes.status !== 200 || !meData.user || meData.user.password !== undefined) {
      throw new Error('Test 8 Failed: /api/auth/me failed with valid cookie');
    }
    console.log('✅ TEST 8 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 9: Access /api/auth/me without authentication
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 9: Access /api/auth/me without authentication');
    const unauthRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'GET',
    });
    const unauthData = await unauthRes.json();
    console.log(`Status: ${unauthRes.status} (Expected: 401)`);
    console.log('Message:', unauthData.message);

    if (unauthRes.status !== 401 || unauthData.success !== false) {
      throw new Error('Test 9 Failed: /api/auth/me should return 401 when unauthenticated');
    }
    console.log('✅ TEST 9 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 10: Logout and verify session is cleared
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 10: Logout (POST /api/auth/logout)');
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        'Cookie': authCookie,
      },
    });
    const logoutData = await logoutRes.json();
    console.log(`Status: ${logoutRes.status} (Expected: 200)`);
    console.log('Message:', logoutData.message);

    const logoutCookie = logoutRes.headers.get('set-cookie');
    console.log('Logout Set-Cookie expires header:', logoutCookie);

    // Verify calling /me with cleared cookie fails
    const postLogoutMe = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Cookie': 'token=',
      },
    });
    console.log('Post-logout /api/auth/me status:', postLogoutMe.status, '(Expected: 401)');

    if (logoutRes.status !== 200 || postLogoutMe.status !== 401) {
      throw new Error('Test 10 Failed: Logout did not clear session properly');
    }
    console.log('✅ TEST 10 PASSED\n');

    // -------------------------------------------------------------------------
    // TEST 11: Test expired or invalid authentication tokens
    // -------------------------------------------------------------------------
    console.log('----------------------------------------------------');
    console.log('Test 11: Test invalid authentication token');
    const fakeTokenRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Cookie': 'token=invalid.tampered.jwttokenhere',
      },
    });
    const fakeTokenData = await fakeTokenRes.json();
    console.log(`Status: ${fakeTokenRes.status} (Expected: 401)`);
    console.log('Message:', fakeTokenData.message);

    if (fakeTokenRes.status !== 401) {
      throw new Error('Test 11 Failed: Invalid token did not return 401');
    }
    console.log('✅ TEST 11 PASSED\n');

    // Clean up test user
    console.log('Cleaning up test user from MongoDB Atlas...');
    await User.deleteOne({ email: testEmail });
    console.log('Test user cleaned up successfully from Atlas.');

    console.log('====================================================');
    console.log('🎉 ALL 11 BACKEND AUTHENTICATION TESTS PASSED SUCCESSFULLY!');
    console.log('====================================================');
  } catch (err) {
    console.error('❌ Test Execution Error:', err);
    process.exit(1);
  } finally {
    if (testServer) {
      testServer.close();
    }
    await mongoose.connection.close();
  }
}

runTests();
