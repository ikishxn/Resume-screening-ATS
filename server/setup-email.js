import nodemailer from 'nodemailer'

// Generate test email account for development
const setupTestEmail = async () => {
  try {
    console.log('🔧 Setting up test email account...')
    
    // Create test account
    const testAccount = await nodemailer.createTestAccount()
    
    console.log('✅ Test email account created successfully!')
    console.log('📧 Email:', testAccount.user)
    console.log('🔑 Password:', testAccount.pass)
    console.log('🌐 SMTP Server:', testAccount.smtp.host)
    console.log('📤 SMTP Port:', testAccount.smtp.port)
    
    // Create transporter with test account
    const transporter = nodemailer.createTransporter({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    })
    
    // Test sending an email
    const testEmail = await transporter.sendMail({
      from: testAccount.user,
      to: testAccount.user,
      subject: 'Test Email - SkillSync',
      html: `
        <h1>🚀 SkillSync Email Test</h1>
        <p>This is a test email to verify the email service is working.</p>
        <p>If you receive this email, the email service is configured correctly!</p>
        <br>
        <p>Best regards,<br>SkillSync Team</p>
      `
    })
    
    console.log('✅ Test email sent successfully!')
    console.log('📧 Message ID:', testEmail.messageId)
    console.log('🔗 Preview URL:', nodemailer.getTestMessageUrl(testEmail))
    
    return {
      user: testAccount.user,
      pass: testAccount.pass,
      previewUrl: nodemailer.getTestMessageUrl(testEmail)
    }
  } catch (error) {
    console.error('❌ Failed to setup test email:', error)
    return null
  }
}

// Run the setup
setupTestEmail()
