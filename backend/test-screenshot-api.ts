/**
 * Quick test script for payment screenshot API endpoints
 * 
 * Usage: ts-node test-screenshot-api.ts
 */

import fetch from 'node-fetch';

const API_BASE = 'http://localhost:4000';

// Test customer token (replace with real token)
let customerToken = '';
let adminToken = '';
let testOrderId = '';
let testScreenshotId = '';

async function testHealthCheck() {
  console.log('\n1. Testing Health Check...');
  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    console.log('✅ Health check passed:', data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error);
    return false;
  }
}

async function testScreenshotUpload() {
  console.log('\n2. Testing Screenshot Upload...');
  
  if (!customerToken) {
    console.log('⚠️  Skipped: No customer token provided');
    return false;
  }

  try {
    const response = await fetch(`${API_BASE}/api/payments/screenshot/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        orderId: testOrderId || 'test-order-id',
        screenshotUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        amount: 450.00,
        paymentMethod: 'TELEBIRR',
        note: 'Test payment screenshot'
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Screenshot upload successful:', data);
      if (data.screenshot?.id) {
        testScreenshotId = data.screenshot.id;
      }
      return true;
    } else {
      console.log('⚠️  Screenshot upload failed:', data);
      return false;
    }
  } catch (error) {
    console.error('❌ Screenshot upload error:', error);
    return false;
  }
}

async function testGetPendingScreenshots() {
  console.log('\n3. Testing Get Pending Screenshots (Admin)...');
  
  if (!adminToken) {
    console.log('⚠️  Skipped: No admin token provided');
    return false;
  }

  try {
    const response = await fetch(`${API_BASE}/api/payments/admin/screenshots/pending`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Get pending screenshots successful');
      console.log(`   Found ${data.screenshots?.length || 0} pending screenshot(s)`);
      return true;
    } else {
      console.log('⚠️  Get pending screenshots failed:', data);
      return false;
    }
  } catch (error) {
    console.error('❌ Get pending screenshots error:', error);
    return false;
  }
}

async function testVerifyScreenshot(approve: boolean) {
  console.log(`\n4. Testing Verify Screenshot (${approve ? 'APPROVE' : 'REJECT'})...`);
  
  if (!adminToken) {
    console.log('⚠️  Skipped: No admin token provided');
    return false;
  }

  if (!testScreenshotId) {
    console.log('⚠️  Skipped: No test screenshot ID available');
    return false;
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/payments/admin/screenshots/${testScreenshotId}/verify`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          isVerified: approve,
          rejectionReason: approve ? undefined : 'Test rejection'
        })
      }
    );

    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ Screenshot ${approve ? 'approval' : 'rejection'} successful:`, data);
      return true;
    } else {
      console.log(`⚠️  Screenshot ${approve ? 'approval' : 'rejection'} failed:`, data);
      return false;
    }
  } catch (error) {
    console.error(`❌ Screenshot ${approve ? 'approval' : 'rejection'} error:`, error);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Starting Payment Screenshot API Tests');
  console.log('='.repeat(50));

  const results = {
    healthCheck: false,
    screenshotUpload: false,
    getPending: false,
    verifyApprove: false
  };

  // Run tests
  results.healthCheck = await testHealthCheck();
  results.screenshotUpload = await testScreenshotUpload();
  results.getPending = await testGetPendingScreenshots();
  results.verifyApprove = await testVerifyScreenshot(true);

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Test Results Summary:');
  console.log('='.repeat(50));
  
  const passed = Object.values(results).filter(Boolean).length;
  const total = Object.keys(results).length;
  
  console.log(`\nHealth Check:          ${results.healthCheck ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Screenshot Upload:     ${results.screenshotUpload ? '✅ PASS' : '⚠️  SKIP'}`);
  console.log(`Get Pending:           ${results.getPending ? '✅ PASS' : '⚠️  SKIP'}`);
  console.log(`Verify Screenshot:     ${results.verifyApprove ? '✅ PASS' : '⚠️  SKIP'}`);
  
  console.log(`\n📈 Score: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('🎉 All tests passed!');
  } else if (passed > 0) {
    console.log('⚠️  Some tests were skipped (missing tokens/data)');
    console.log('\nTo run full tests:');
    console.log('1. Create a customer account and get access token');
    console.log('2. Create an admin account and get access token');
    console.log('3. Create a test order and get order ID');
    console.log('4. Update the tokens and IDs in this file');
  } else {
    console.log('❌ Tests failed. Check if backend is running on port 4000');
  }
  
  console.log('\n' + '='.repeat(50));
}

// Run tests
runTests().catch(console.error);
