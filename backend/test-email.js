/**
 * Berry Delivery - Email Service Test Script
 * Tests Brevo SMTP connection and sends a test email
 */

const nodemailer = require('nodemailer');
require('dotenv').config({ path: '../.env' });

console.log('\n🧪 Berry Delivery Email Service Test\n');
console.log('=====================================\n');

// Display current configuration
console.log('📧 Email Configuration:');
console.log(`   Host: ${process.env.EMAIL_HOST}`);
console.log(`   Port: ${process.env.EMAIL_PORT}`);
console.log(`   User: ${process.env.EMAIL_USER}`);
console.log(`   From: ${process.env.EMAIL_FROM}`);
console.log(`   Password: ${process.env.EMAIL_PASSWORD ? '***' + process.env.EMAIL_PASSWORD.slice(-4) : 'NOT SET'}\n`);

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp-relay.brevo.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // Use TLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Test connection
console.log('🔌 Testing SMTP connection...\n');

transporter.verify(function(error, success) {
  if (error) {
    console.error('❌ SMTP Connection Failed:');
    console.error(`   Error: ${error.message}\n`);
    
    if (error.message.includes('Authentication failed') || error.message.includes('535')) {
      console.log('💡 Troubleshooting Steps:');
      console.log('   1. Log in to https://app.brevo.com');
      console.log('   2. Go to: Settings → SMTP & API → SMTP');
      console.log('   3. Generate a NEW SMTP key');
      console.log('   4. Update EMAIL_PASSWORD in .env with the new key');
      console.log('   5. Verify sender email in: Settings → Senders & IP\n');
      console.log(`   6. Verify sender email: ${process.env.EMAIL_FROM?.match(/<(.+)>/)?.[1] || process.env.EMAIL_FROM}`);
    }
    
    process.exit(1);
  } else {
    console.log('✅ SMTP Connection Successful!\n');
    
    // Send test email
    const testEmail = process.env.EMAIL_FROM?.match(/<(.+)>/)?.[1] || process.env.EMAIL_USER || 'melesemuche70@gmail.com';
    
    console.log(`📤 Sending test email to: ${testEmail}\n`);
    
    transporter.sendMail({
      from: process.env.EMAIL_FROM || `"Berry Delivery" <${process.env.EMAIL_USER}>`,
      to: testEmail,
      subject: '✅ Berry Delivery Email Test - Success!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; background: #f4f6f8; margin: 0; padding: 24px; }
            .container { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
            .header { background: #10b981; padding: 32px 24px; text-align: center; color: #fff; }
            .header h1 { margin: 0; font-size: 24px; font-weight: bold; }
            .content { padding: 32px 28px; }
            .success-box { background: #ecfdf5; border: 2px solid #10b981; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
            .success-icon { font-size: 48px; margin-bottom: 16px; }
            .footer { background: #f8fafc; padding: 18px 24px; text-align: center; font-size: 12px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🍇 Berry Delivery</h1>
              <p>Email Service Test</p>
            </div>
            <div class="content">
              <div class="success-box">
                <div class="success-icon">✅</div>
                <h2 style="color: #10b981; margin: 0 0 8px 0;">Email Service Working!</h2>
                <p style="color: #059669; margin: 0;">Your Brevo SMTP configuration is correct.</p>
              </div>
              <p style="font-size: 14px; color: #475569; line-height: 1.6;">
                This is a test email from Berry Delivery System. Your email service is now configured and ready to send OTP codes for user registration and password resets.
              </p>
              <p style="font-size: 14px; color: #475569; line-height: 1.6;">
                <strong>Test Details:</strong><br>
                SMTP Server: ${process.env.EMAIL_HOST}<br>
                Port: ${process.env.EMAIL_PORT}<br>
                Time: ${new Date().toISOString()}
              </p>
            </div>
            <div class="footer">
              © ${new Date().getFullYear()} Berry Delivery. All rights reserved.
            </div>
          </div>
        </body>
        </html>
      `
    }, function(error, info) {
      if (error) {
        console.error('❌ Failed to send test email:');
        console.error(`   Error: ${error.message}\n`);
        process.exit(1);
      } else {
        console.log('✅ Test Email Sent Successfully!');
        console.log(`   Message ID: ${info.messageId}`);
        console.log(`   Response: ${info.response}\n`);
        console.log('🎉 Email service is working correctly!\n');
        process.exit(0);
      }
    });
  }
});
