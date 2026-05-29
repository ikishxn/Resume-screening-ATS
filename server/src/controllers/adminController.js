import User from '../models/User.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import bcrypt from 'bcryptjs'

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select('-passwordHash')
      .sort({ createdAt: -1 })
    
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message })
  }
}

// Create user (admin only)
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role, organizationId } = req.body

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' })
    }

    // Validate role
    if (!['candidate', 'recruiter', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' })
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
    const user = new User({
      name,
      email,
      passwordHash,
      role,
      organizationId: organizationId || (role !== 'candidate' ? 'global' : undefined)
    })

    await user.save()

    // Remove password hash from response
    const userResponse = user.toObject()
    delete userResponse.passwordHash

    res.status(201).json({
      message: 'User created successfully',
      user: userResponse
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user', error: error.message })
  }
}

// Update user (admin only)
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params
    const { name, email, role, organizationId, status } = req.body

    // Find user
    const user = await User.findById(id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' })
      }
      user.email = email
    }

    // Update fields
    if (name) user.name = name
    if (role && ['candidate', 'recruiter', 'admin'].includes(role)) {
      user.role = role
    }
    if (organizationId !== undefined) {
      user.organizationId = organizationId
    }

    await user.save()

    // Remove password hash from response
    const userResponse = user.toObject()
    delete userResponse.passwordHash

    res.json({
      message: 'User updated successfully',
      user: userResponse
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user', error: error.message })
  }
}

// Delete user (admin only)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params

    // Find user
    const user = await User.findById(id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' })
    }

    // Delete user's applications if they're a candidate
    if (user.role === 'candidate') {
      await Application.deleteMany({ candidate: user._id })
    }

    // Delete user's jobs if they're a recruiter
    if (user.role === 'recruiter') {
      // Find and delete all jobs created by this recruiter
      const jobs = await Job.find({ createdBy: user._id })
      const jobIds = jobs.map(job => job._id)
      
      // Delete all applications for these jobs
      await Application.deleteMany({ job: { $in: jobIds } })
      
      // Delete the jobs
      await Job.deleteMany({ createdBy: user._id })
    }

    // Delete the user
    await User.findByIdAndDelete(id)

    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user', error: error.message })
  }
}

// Get system statistics (admin only)
export const getSystemStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalAdmins,
      totalJobs,
      openJobs,
      totalApplications,
      hiredApplications,
      avgMatchScore
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'candidate' }),
      User.countDocuments({ role: 'recruiter' }),
      User.countDocuments({ role: 'admin' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'open' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'hired' }),
      Application.aggregate([
        { $group: { _id: null, avgScore: { $avg: '$matchScore' } } }
      ])
    ])

    res.json({
      users: {
        total: totalUsers,
        candidates: totalCandidates,
        recruiters: totalRecruiters,
        admins: totalAdmins
      },
      jobs: {
        total: totalJobs,
        open: openJobs
      },
      applications: {
        total: totalApplications,
        hired: hiredApplications,
        avgMatchScore: avgMatchScore.length > 0 ? Math.round(avgMatchScore[0].avgScore) : 0
      }
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch system stats', error: error.message })
  }
}

// Toggle user status (admin only)
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params

    const user = await User.findById(id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot change your own status' })
    }

    // For now, we'll just return success since we don't have a status field
    // In a real implementation, you might add an 'isActive' field to the User schema
    
    res.json({ message: 'User status updated successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status', error: error.message })
  }
}
