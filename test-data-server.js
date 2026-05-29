import express from 'express'
import Application from './server/src/models/Application.js'
import User from './server/src/models/User.js'
import Job from './server/src/models/Job.js'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, 'server', '.env') })

const app = express()
app.use(express.json())

// Test endpoint to create sample applications
app.post('/create-test-apps', async (req, res) => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    // Get test data
    const job = await Job.findOne({ title: 'Software Engineer' })
    
    if (!job) {
      return res.status(404).json({ message: 'Test job not found' })
    }
    
    // Create test candidates if they don't exist
    const testCandidates = [
      { name: 'John Doe', email: 'john@test.com', skills: ['JavaScript', 'React', 'Node.js'] },
      { name: 'Jane Smith', email: 'jane@test.com', skills: ['JavaScript', 'React', 'TypeScript'] },
      { name: 'Mike Johnson', email: 'mike@test.com', skills: ['JavaScript', 'Node.js', 'Python'] }
    ]
    
    const createdApplications = []
    
    for (const candidateData of testCandidates) {
      // Check if user exists
      let user = await User.findOne({ email: candidateData.email })
      if (!user) {
        user = new User({
          name: candidateData.name,
          email: candidateData.email,
          passwordHash: 'dummy-hash',
          role: 'candidate'
        })
        await user.save()
      }
      
      // Create applications with different statuses
      const statuses = ['screened', 'shortlisted', 'shortlisted']
      
      for (let i = 0; i < statuses.length; i++) {
        const application = new Application({
          candidate: user._id,
          job: job._id,
          organizationId: job.organizationId,
          resumePath: `resumes/${candidateData.name.toLowerCase().replace(' ', '-')}-resume.pdf`,
          matchScore: 75 + Math.floor(Math.random() * 20),
          matchingSkills: candidateData.skills,
          missingMustHaveSkills: [],
          missingGoodToHaveSkills: i === 0 ? ['TypeScript', 'Python'] : ['Python'],
          status: statuses[i]
        })
        
        await application.save()
        createdApplications.push({
          id: application._id,
          candidate: candidateData.name,
          status: statuses[i],
          matchScore: application.matchScore
        })
      }
    }
    
    res.json({
      message: 'Test applications created successfully',
      applications: createdApplications
    })
    
  } catch (error) {
    console.error('Error creating test applications:', error)
    res.status(500).json({ message: 'Internal server error' })
  } finally {
    await mongoose.disconnect()
  }
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`)
  console.log(`POST http://localhost:${PORT}/create-test-apps to create test applications`)
})
