# Gmail SMTP Setup Guide for SkillSync

## 🚀 Professional Email Setup for Password Reset

### 📧 What This Does:
- Sends real password reset emails to Gmail users
- Professional email templates with your branding
- Automatic email delivery to user inboxes
- Fallback to development mode if Gmail not configured

### 🔧 Gmail SMTP Configuration:

#### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/
2. Click "Security" → "2-Step Verification"
3. Enable 2-Step Verification

#### Step 2: Generate App Password
1. Go to Google App Passwords: https://myaccount.google.com/apppasswords
2. Select "Mail" for the app
3. Select "Other (Custom name)" → Enter "SkillSync"
4. Click "Generate"
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

#### Step 3: Set Environment Variables
Create a `.env` file in your server directory:

```env
# Gmail SMTP Configuration
GMAIL_USER=your-gmail-address@gmail.com
GMAIL_PASS=your-16-character-app-password
EMAIL_FROM="SkillSync <noreply@skillsync.com>"
FRONTEND_URL=http://localhost:3000
```

#### Step 4: Install Dependencies (if not already installed)
```bash
cd server
npm install nodemailer
```

#### Step 5: Restart Server
```bash
npm run dev
```

### ✅ Testing the Setup:

#### Test with a Real Gmail Account:
1. Go to your app's forgot password page
2. Enter a real Gmail address
3. Check the Gmail inbox
4. You should receive a professional password reset email

### 🎨 Professional Email Features:

#### ✨ What Users Will See:
- **Beautiful HTML email** with your branding
- **Professional design** with gradient headers
- **Security notices** and expiration warnings
- **Direct reset button** and copy-paste link
- **Mobile-responsive** design

#### 📧 Email Template Includes:
- SkillSync logo and branding
- Clear instructions
- Security warnings
- Professional footer
- Contact information

### 🔍 Troubleshooting:

#### If Gmail Fails:
- **Check 2FA**: Make sure 2-factor authentication is enabled
- **Check App Password**: Use the 16-character app password, not your regular password
- **Check Environment**: Ensure `.env` file is properly configured
- **Check Network**: Make sure port 587 is not blocked

#### Fallback Behavior:
- If Gmail fails, automatically falls back to Ethereal (development)
- If Ethereal fails, shows reset link directly in UI
- Always provides a way for users to reset password

### 🚀 Production Deployment:

#### For Production:
1. Use a dedicated email address (e.g., `noreply@yourcompany.com`)
2. Set up proper SPF/DKIM records
3. Consider using a service like SendGrid for higher volume
4. Monitor email deliverability

#### Alternative Email Services:
- **SendGrid**: Professional email service
- **Mailgun**: Developer-friendly email API
- **AWS SES**: Amazon's email service
- **Postmark**: Transactional email service

### 🎯 Benefits:

#### ✅ Professional Experience:
- Real emails in user inboxes
- Professional branding
- Better user experience
- Increased trust and credibility

#### ✅ Technical Benefits:
- Reliable email delivery
- Fallback mechanisms
- Error handling
- Development-friendly

### 📞 Support:

If you need help setting up Gmail SMTP:
1. Check the Google Account Help Center
2. Verify 2FA and App Password setup
3. Test with the provided troubleshooting steps

---

**🎉 Once configured, your users will receive professional password reset emails directly in their Gmail inboxes!**
