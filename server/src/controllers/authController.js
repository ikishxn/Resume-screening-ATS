import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../models/User.js'
import { sendPasswordResetEmail } from '../services/emailService.js'

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'dev-secret-change-me'
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      organizationId: user.organizationId || null,
    },
    secret,
    { expiresIn: '7d' },
  )
}

// Store reset tokens (in production, use Redis or database)
const resetTokens = new Map()

export const requestPasswordReset = async (req, res) => {
  const { email } = req.body

  if (!email) {
    return res.status(400).json({ message: 'Email is required' })
  }

  try {
    const user = await User.findOne({ email })
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ message: 'If an account with that email exists, a password reset link has been sent.' })
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenExpiry = Date.now() + 3600000 // 1 hour

    // Store token (in production, store in database)
    resetTokens.set(resetToken, {
      userId: user._id,
      email: user.email,
      expiry: resetTokenExpiry
    })

    try {
      // Send automated email
      const emailResult = await sendPasswordResetEmail(email, resetToken)
      
      console.log(`✅ Password reset email sent to ${email}`)
      console.log(`📧 Message ID: ${emailResult.messageId}`)
      
      if (emailResult.previewUrl) {
        console.log(`🔗 Preview email: ${emailResult.previewUrl}`)
      }

      // Always include reset link in response for development
      res.json({ 
        message: 'Password reset email sent! Please check your inbox.',
        emailSent: true,
        previewUrl: emailResult.previewUrl,
        resetLink: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`
      })
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
      
      // Fallback to console method if email fails
      console.log(`Password reset token for ${email}: ${resetToken}`)
      console.log(`Reset link: ${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`)
      
      res.json({ 
        message: 'Password reset link generated! Check console for reset link.',
        resetToken: resetToken,
        resetLink: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`,
        emailSent: false
      })
    }
  } catch (error) {
    console.error('Password reset request error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' })
  }

  try {
    const resetData = resetTokens.get(token)
    
    if (!resetData) {
      return res.status(400).json({ message: 'Invalid or expired reset token' })
    }

    if (Date.now() > resetData.expiry) {
      resetTokens.delete(token)
      return res.status(400).json({ message: 'Reset token has expired' })
    }

    const user = await User.findById(resetData.userId)
    if (!user) {
      return res.status(400).json({ message: 'User not found' })
    }

    // Hash new password
    const hash = await bcrypt.hash(newPassword, 10)
    user.passwordHash = hash
    await user.save()

    // Remove used token
    resetTokens.delete(token)

    res.json({ message: 'Password reset successful' })
  } catch (error) {
    console.error('Password reset error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const verifyResetToken = async (req, res) => {
  const { token } = req.params

  if (!token) {
    return res.status(400).json({ message: 'Token is required' })
  }

  try {
    const resetData = resetTokens.get(token)
    
    if (!resetData) {
      return res.status(400).json({ message: 'Invalid or expired reset token' })
    }

    if (Date.now() > resetData.expiry) {
      resetTokens.delete(token)
      return res.status(400).json({ message: 'Reset token has expired' })
    }

    res.json({ 
      valid: true, 
      email: resetData.email 
    })
  } catch (error) {
    console.error('Token verification error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const register = async (req, res) => {
  const { name, email, password, role, organizationId } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const existing = await User.findOne({ email })
  if (existing) {
    return res.status(409).json({ message: 'Email already in use' })
  }

  const hash = await bcrypt.hash(password, 10)

  const effectiveRole = role && ['candidate', 'recruiter', 'admin'].includes(role)
    ? role
    : 'candidate'

  const user = await User.create({
    name,
    email,
    passwordHash: hash,
    role: effectiveRole,
    organizationId:
      effectiveRole === 'candidate'
        ? null
        : organizationId || `org-${email.split('@')[1] || 'default'}`,
  })

  const token = generateToken(user)

  res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    },
  })
}

export const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Missing credentials' })
  }

  const user = await User.findOne({ email })
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const token = generateToken(user)

  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    },
  })
}

export const me = async (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    organizationId: req.user.organizationId,
  })
}
