import Application from './server/src/models/Application.js'
import User from './server/src/models/User.js'
import Job from './server/src/models/Job.js'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load .env from server directory
dotenv.config({ path: path.join(__dirname, 'server', '.env') })

async function createTestApplication() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    // Get the test job
    const job = await Job.findOne({ title: 'Software Engineer' })
    if (!job) {
      console.log('Job not found')
      return
    }
    
    // Get the test candidate
    const candidate = await User.findOne({ email: 'candidate@test.com' })
    if (!candidate) {
      console.log('Candidate not found')
      return
    }
    
    // Create a test application
    const application = await Application.create({
      candidate: candidate._id,
      job: job._id,
      organizationId: job.organizationId,
      resumePath: 'resumes/test-resume.pdf',
      matchScore: 85,
      matchingSkills: ['JavaScript', 'React', 'Node.js'],
      missingMustHaveSkills: [],
      missingGoodToHaveSkills: ['TypeScript', 'Python'],
      status: 'screened'
    })
    
    console.log('Test application created:', application._id)
    
    // Create another one as shortlisted for testing hire button
    const shortlistedApp = await Application.create({
      candidate: candidate._id,
      job: job._id,
      organizationId: job.organizationId,
      resumePath: 'resumes/test-resume2.pdf',
      matchScore: 92,
      matchingSkills: ['JavaScript', 'React', 'Node.js', 'TypeScript'],
      missingMustHaveSkills: [],
      missingGoodToHaveSkills: ['Python'],
      status: 'shortlisted'
    })
    
    console.log('Shortlisted application created:', shortlistedApp._id)
    
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.disconnect()
  }
}

createTestApplication()
