import express from 'express'
import { authenticate, authorize } from '../middleware/authMiddleware.js'
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getSystemStats,
  toggleUserStatus
} from '../controllers/adminController.js'

const router = express.Router()

// Apply authentication middleware to all routes
router.use(authenticate)

// Apply admin authorization to all routes
router.use(authorize('admin'))

// User Management Routes
router.get('/users', getAllUsers)
router.post('/users', createUser)
router.put('/users/:id', updateUser)
router.delete('/users/:id', deleteUser)
router.patch('/users/:id/toggle-status', toggleUserStatus)

// System Statistics
router.get('/stats', getSystemStats)

export default router
