import express from 'express'
import fs from 'fs'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import {
  applyToJob,
  listApplicationsForJob,
  listMyApplications,
  bulkUploadResumes,
  updateApplicationStatus,
  getResume,
  getAllApplicationsForRecruiter,
} from '../controllers/applicationController.js'
import { authenticate, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadsDir = path.join(__dirname, '..', '..', 'uploads', 'resumes')
fs.mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    const ext = path.extname(file.originalname)
    cb(null, `${unique}${ext}`)
  },
})

// 1. Add File Filtering for Word & PDF
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
    'application/msword'
  ]

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'), false)
  }
}

// 2. Apply filter to multer
const upload = multer({ 
  storage, 
  fileFilter 
})

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

router.use(authenticate)

router.post(
  '/jobs/:jobId/apply',
  authorize('candidate'),
  upload.single('resume'),
  asyncHandler(applyToJob),
)

router.post(
  '/jobs/:jobId/bulk',
  authorize('recruiter', 'admin'),
  upload.array('resumes', 30),
  asyncHandler(bulkUploadResumes),
)

router.get(
  '/jobs/:jobId',
  authorize('recruiter', 'admin'),
  asyncHandler(listApplicationsForJob),
)

router.get('/me', authorize('candidate'), asyncHandler(listMyApplications))

router.get(
  '/all',
  authorize('recruiter', 'admin'),
  asyncHandler(getAllApplicationsForRecruiter),
)

router.patch(
  '/:id/status',
  authorize('recruiter', 'admin'),
  asyncHandler(updateApplicationStatus),
)

router.get('/:id/resume', asyncHandler(getResume))

export default router