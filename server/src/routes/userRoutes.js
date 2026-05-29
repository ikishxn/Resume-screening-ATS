import express from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { authenticate } from '../middleware/authMiddleware.js'

const router = express.Router()

// This middleware runs for all routes below it
router.use(authenticate)

/* ==========================================
   GET PROFILE (This fixes your 404 error)
   ========================================== */
router.get('/profile', async (req, res) => {
  try {
    // req.user._id comes from your authenticate middleware
    // We use .select('-passwordHash') to ensure we don't accidentally send the password back to the frontend
    const user = await User.findById(req.user._id).select('-passwordHash')

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to fetch profile' })
  }
})

/* ==========================================
   UPDATE PROFILE (Your existing code)
   ========================================== */
router.put('/profile', async (req, res) => {
  try {
    const { name, organizationId, password } = req.body

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (name !== undefined) user.name = name
    if (organizationId !== undefined) user.organizationId = organizationId

    if (password) {
      const hash = await bcrypt.hash(password, 10)
      user.passwordHash = hash
    }

    await user.save()

    res.json({
      message: 'Profile updated',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Update failed' })
  }
})

export default router