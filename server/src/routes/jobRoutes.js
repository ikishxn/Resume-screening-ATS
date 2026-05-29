import express from 'express'
import {
  createJob,
  listJobs,
  getJob,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js'
import { authenticate, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(authenticate)

router
  .route('/')
  .get(listJobs)
  .post(authorize('recruiter', 'admin'), createJob)

router
  .route('/:id')
  .get(getJob)
  .put(authorize('recruiter', 'admin'), updateJob)
  .delete(authorize('admin'), deleteJob)

export default router

