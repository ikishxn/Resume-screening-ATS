import express from 'express'
import { register, login, me, requestPasswordReset, resetPassword, verifyResetToken } from '../controllers/authController.js'
import { authenticate } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', authenticate, me)

// Password reset routes
router.post('/forgot-password', requestPasswordReset)
router.post('/reset-password', resetPassword)
router.get('/verify-reset-token/:token', verifyResetToken)

export default router

