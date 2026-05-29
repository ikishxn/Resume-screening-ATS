import express from 'express'
import dotenv from 'dotenv'
import 'dotenv/config'; 
import cors from 'cors'
import morgan from 'morgan'
import path from 'path'
import { fileURLToPath } from 'url'
import connectDB from './src/config/db.js'
import resumeRoutes from './src/routes/resumeRoutes.js'

// --- Route Imports ---
import authRoutes from './src/routes/authRoutes.js'
import jobRoutes from './src/routes/jobRoutes.js'
import applicationRoutes from './src/routes/applicationRoutes.js'
import userRoutes from './src/routes/userRoutes.js'
import contactRoutes from './src/routes/contactRoutes.js'
import adminRoutes from './src/routes/adminRoutes.js'

import { notFound, errorHandler } from './src/middleware/errorMiddleware.js'

dotenv.config()

const app = express()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const clientOrigin = process.env.CLIENT_URL
const isDev = process.env.NODE_ENV !== 'production'

const corsOptions = isDev
  ? {
      origin: true,
      credentials: true,
    }
  : {
      origin: clientOrigin ? clientOrigin.split(',') : false,
      credentials: true,
    }

app.use(cors(corsOptions))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// --- API Routes ---
app.use('/api/auth', authRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/users', userRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/resume', resumeRoutes)
app.use('/api/admin', adminRoutes)

// Test endpoint for creating sample applications
app.post('/api/test/create-applications', async (req, res) => {
  try {
    const Application = (await import('./src/models/Application.js')).default
    const User = (await import('./src/models/User.js')).default
    const Job = (await import('./src/models/Job.js')).default
    
    // Get test job
    const job = await Job.findOne({ title: 'Software Engineer' })
    if (!job) {
      return res.status(404).json({ message: 'Test job not found' })
    }
    
    // Create test applications
    const testApplications = [
      {
        name: 'John Doe',
        email: 'john@test.com',
        status: 'screened',
        matchScore: 85,
        skills: ['JavaScript', 'React', 'Node.js']
      },
      {
        name: 'Jane Smith', 
        email: 'jane@test.com',
        status: 'shortlisted',
        matchScore: 92,
        skills: ['JavaScript', 'React', 'TypeScript', 'Node.js']
      },
      {
        name: 'Mike Johnson',
        email: 'mike@test.com', 
        status: 'shortlisted',
        matchScore: 78,
        skills: ['JavaScript', 'Node.js', 'Python']
      }
    ]
    
    const results = []
    
    for (const appData of testApplications) {
      // Create or get user
      let user = await User.findOne({ email: appData.email })
      if (!user) {
        user = new User({
          name: appData.name,
          email: appData.email,
          passwordHash: 'dummy-hash-' + Date.now(),
          role: 'candidate'
        })
        await user.save()
      }
      
      // Create application
      const application = new Application({
        candidate: user._id,
        job: job._id,
        organizationId: job.organizationId,
        resumePath: `resumes/${appData.name.toLowerCase().replace(' ', '-')}-resume.pdf`,
        matchScore: appData.matchScore,
        matchingSkills: appData.skills,
        missingMustHaveSkills: [],
        missingGoodToHaveSkills: ['TypeScript', 'Python'].filter(s => !appData.skills.includes(s)),
        status: appData.status
      })
      
      await application.save()
      results.push({
        id: application._id,
        candidate: appData.name,
        status: appData.status,
        matchScore: appData.matchScore
      })
    }
    
    res.json({
      message: 'Test applications created successfully',
      count: results.length,
      applications: results
    })
    
  } catch (error) {
    console.error('Error creating test applications:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

// Admin setup endpoint
app.post('/api/admin/setup', async (req, res) => {
  try {
    const User = (await import('./src/models/User.js')).default
    const bcrypt = await import('bcryptjs')
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@skillsync.com' })
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin user already exists' })
    }
    
    // Create admin user
    const passwordHash = await bcrypt.default.hash('admin123', 10)
    
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@skillsync.com',
      passwordHash: passwordHash,
      role: 'admin',
      organizationId: 'global'
    })
    
    await admin.save()
    
    res.json({
      message: 'Admin user created successfully',
      admin: {
        email: 'admin@skillsync.com',
        password: 'admin123',
        role: 'admin'
      }
    })
    
  } catch (error) {
    console.error('Error creating admin:', error)
    res.status(500).json({ message: 'Internal server error', error: error.message })
  }
})

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB', error)
    process.exit(1)
  })