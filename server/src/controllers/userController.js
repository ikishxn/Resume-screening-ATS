import bcrypt from 'bcryptjs'
import User from '../models/User.js'


export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Update basic fields
    if (req.body.name !== undefined) user.name = req.body.name
    if (req.body.email !== undefined) user.email = req.body.email
    if (req.body.organizationId !== undefined)
      user.organizationId = req.body.organizationId

    // ✅ Handle password change PROPERLY
    if (req.body.password) {
      const salt = await bcrypt.genSalt(10)
      user.passwordHash = await bcrypt.hash(req.body.password, salt)
    }

    await user.save()

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}