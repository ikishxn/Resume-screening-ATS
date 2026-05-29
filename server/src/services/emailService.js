import nodemailer from 'nodemailer'

// Professional email service for password reset
export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`
  
  try {
    // Create Gmail transporter for production
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.GMAIL_USER || 'your-app@gmail.com',
        pass: process.env.GMAIL_PASS || 'your-app-password'
      }
    })

    // Professional email template
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"SkillSync" <noreply@skillsync.com>',
      to: email,
      subject: '🔐 Password Reset Request - SkillSync',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset - SkillSync</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f8f9fa;
            }
            .container {
              max-width: 600px;
              margin: 20px auto;
              background: white;
              border-radius: 12px;
              box-shadow: 0 4px 20px rgba(0,0,0,0.1);
              overflow: hidden;
            }
            .header {
              background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
              color: white;
              padding: 40px 30px;
              text-align: center;
            }
            .logo {
              font-size: 32px;
              font-weight: bold;
              margin-bottom: 10px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
            }
            .logo-icon {
              width: 40px;
              height: 40px;
            }
            .title {
              font-size: 24px;
              margin-bottom: 10px;
            }
            .content {
              padding: 40px 30px;
            }
            .greeting {
              font-size: 18px;
              margin-bottom: 20px;
              color: #1f2937;
            }
            .message {
              margin-bottom: 30px;
              color: #4b5563;
            }
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            .reset-button {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 16px 32px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
              font-size: 16px;
              box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
              transition: all 0.3s ease;
            }
            .reset-button:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
            }
            .link-text {
              margin-bottom: 20px;
              color: #6b7280;
            }
            .reset-link {
              word-break: break-all;
              background: #f3f4f6;
              padding: 15px;
              border-radius: 6px;
              font-family: 'Courier New', monospace;
              font-size: 14px;
              color: #4f46e5;
              border: 1px solid #e5e7eb;
            }
            .security-notice {
              background: linear-gradient(135deg, #fff3cd 0%, #fef3c7 100%);
              border: 1px solid #f59e0b;
              border-radius: 8px;
              padding: 20px;
              margin: 30px 0;
              color: #92400e;
            }
            .security-notice strong {
              color: #78350f;
            }
            .footer {
              background: #f8f9fa;
              padding: 30px;
              text-align: center;
              border-top: 1px solid #e5e7eb;
            }
            .footer-text {
              color: #6b7280;
              font-size: 14px;
              line-height: 1.5;
            }
            .divider {
              height: 1px;
              background: #e5e7eb;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">
                <svg class="logo-icon" viewBox="0 0 200 60" fill="none">
                  <!-- Shield Background -->
                  <rect x="10" y="5" width="50" height="50" rx="8" fill="white" stroke="#2563eb" stroke-width="2"/>
                  <!-- Document Icon -->
                  <rect x="20" y="15" width="30" height="35" rx="2" fill="#2563eb" opacity="0.3"/>
                  <!-- Checkmark -->
                  <circle cx="35" cy="45" r="6" fill="#10b981"/>
                  <path d="M32 45 L34 47 L38 43" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                </svg>
                SkillSync
              </div>
              <h1 class="title">Password Reset Request</h1>
            </div>
            
            <div class="content">
              <p class="greeting">Hello,</p>
              
              <p class="message">
                We received a request to reset your password for your SkillSync account. 
                Click the button below to reset your password securely:
              </p>
              
              <div class="button-container">
                <a href="${resetLink}" class="reset-button">🔐 Reset Password</a>
              </div>
              
              <p class="link-text">
                Or copy and paste this link into your browser:
              </p>
              <div class="reset-link">
                ${resetLink}
              </div>
              
              <div class="security-notice">
                <strong>🔒 Security Notice:</strong> This link will expire in 1 hour for your security. 
                If you didn't request this password reset, please ignore this email and your account will remain secure.
              </div>
              
              <p class="message">
                If you have any questions or need assistance, please contact our support team.
              </p>
            </div>
            
            <div class="footer">
              <div class="footer-text">
                <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
                <div class="divider"></div>
                <p>© 2026 SkillSync. All rights reserved.</p>
                <p>Transform your recruitment process with intelligent candidate matching.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    }

    // Send the email
    const info = await transporter.sendMail(mailOptions)
    
    console.log('✅ Professional password reset email sent successfully!')
    console.log('📧 Email sent to:', email)
    console.log('📨 Message ID:', info.messageId)
    console.log('🔑 Reset link:', resetLink)
    
    return {
      success: true,
      messageId: info.messageId,
      emailSent: true
    }
    
  } catch (error) {
    console.error('❌ Gmail email sending failed:', error.message)
    
    // Fallback to Ethereal for development
    console.log('🔄 Falling back to Ethereal email service...')
    
    try {
      const testAccount = await nodemailer.createTestAccount()
      const etherealTransporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      })

      const mailOptions = {
        from: '"SkillSync" <noreply@skillsync.com>',
        to: email,
        subject: '🔐 Password Reset Request - SkillSync',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset - SkillSync</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                background-color: #f8f9fa;
              }
              .container {
                max-width: 600px;
                margin: 20px auto;
                background: white;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                overflow: hidden;
              }
              .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 40px 30px;
                text-align: center;
              }
              .logo {
                font-size: 32px;
                font-weight: bold;
                margin-bottom: 10px;
              }
              .title {
                font-size: 24px;
                margin-bottom: 10px;
              }
              .content {
                padding: 40px 30px;
              }
              .greeting {
                font-size: 18px;
                margin-bottom: 20px;
                color: #1f2937;
              }
              .message {
                margin-bottom: 30px;
                color: #4b5563;
              }
              .button-container {
                text-align: center;
                margin: 30px 0;
              }
              .reset-button {
                display: inline-block;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 16px 32px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: bold;
                font-size: 16px;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
                transition: all 0.3s ease;
              }
              .reset-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
              }
              .link-text {
                margin-bottom: 20px;
                color: #6b7280;
              }
              .reset-link {
                word-break: break-all;
                background: #f3f4f6;
                padding: 15px;
                border-radius: 6px;
                font-family: 'Courier New', monospace;
                font-size: 14px;
                color: #4f46e5;
                border: 1px solid #e5e7eb;
              }
              .security-notice {
                background: linear-gradient(135deg, #fff3cd 0%, #fef3c7 100%);
                border: 1px solid #f59e0b;
                border-radius: 8px;
                padding: 20px;
                margin: 30px 0;
                color: #92400e;
              }
              .security-notice strong {
                color: #78350f;
              }
              .footer {
                background: #f8f9fa;
                padding: 30px;
                text-align: center;
                border-top: 1px solid #e5e7eb;
              }
              .footer-text {
                color: #6b7280;
                font-size: 14px;
                line-height: 1.5;
              }
              .divider {
                height: 1px;
                background: #e5e7eb;
                margin: 20px 0;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <div class="logo">
                  <svg class="logo-icon" viewBox="0 0 200 60" fill="none">
                    <!-- Shield Background -->
                    <rect x="10" y="5" width="50" height="50" rx="8" fill="white" stroke="#2563eb" stroke-width="2"/>
                    <!-- Document Icon -->
                    <rect x="20" y="15" width="30" height="35" rx="2" fill="#2563eb" opacity="0.3"/>
                    <!-- Checkmark -->
                    <circle cx="35" cy="45" r="6" fill="#10b981"/>
                    <path d="M32 45 L34 47 L38 43" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                  </svg>
                  SkillSync
                </div>
                <h1 class="title">Password Reset Request</h1>
              </div>
              
              <div class="content">
                <p class="greeting">Hello,</p>
                
                <p class="message">
                  We received a request to reset your password for your SkillSync account. 
                  Click the button below to reset your password securely:
                </p>
                
                <div class="button-container">
                  <a href="${resetLink}" class="reset-button">🔐 Reset Password</a>
                </div>
                
                <p class="link-text">
                  Or copy and paste this link into your browser:
                </p>
                <div class="reset-link">
                  ${resetLink}
                </div>
                
                <div class="security-notice">
                  <strong>🔒 Security Notice:</strong> This link will expire in 1 hour for your security. 
                  If you didn't request this password reset, please ignore this email and your account will remain secure.
                </div>
                
                <p class="message">
                  If you have any questions or need assistance, please contact our support team.
                </p>
              </div>
              
              <div class="footer">
                <div class="footer-text">
                  <p>This is an automated message from SkillSync. Please do not reply to this email.</p>
                  <div class="divider"></div>
                  <p>© 2026 SkillSync. All rights reserved.</p>
                  <p>Transform your recruitment process with intelligent candidate matching.</p>
                </div>
              </div>
            </div>
          </body>
          </html>
        `
      }

      const info = await etherealTransporter.sendMail(mailOptions)
      const previewUrl = nodemailer.getTestMessageUrl(info)
      
      console.log('✅ Fallback email sent to Ethereal')
      console.log('🔗 Preview URL:', previewUrl)
      console.log('🔑 Reset link:', resetLink)
      
      return {
        success: true,
        messageId: info.messageId,
        previewUrl: previewUrl,
        emailSent: true,
        fallback: 'ethereal'
      }
      
    } catch (fallbackError) {
      console.error('❌ Fallback email also failed:', fallbackError)
      
      // Final fallback - console method
      console.log('🔄 Final fallback to console method...')
      console.log('📧 Password reset request for:', email)
      console.log('🔑 Reset token:', resetToken)
      console.log('🔗 Reset link:', resetLink)
      console.log('⏰ Token expires in: 1 hour')
      
      return {
        success: false,
        resetToken: resetToken,
        resetLink: resetLink,
        emailSent: false,
        fallback: 'console'
      }
    }
  }
}
