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

async function createTestApp() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    // Get test data
    const job = await Job.findOne({ title: 'Software Engineer' })
    const candidate = await User.findOne({ email: 'candidate2@test.com' })
    
    if (!job || !candidate) {
      console.log('Test data not found')
      console.log('Job:', job)
      console.log('Candidate:', candidate)
      return
    }
    
    // Create a shortlisted application
    const application = new Application({
      candidate: candidate._id,
      job: job._id,
      organizationId: job.organizationId,
      resumePath: 'resumes/test-resume.pdf',
      matchScore: 85,
      matchingSkills: ['JavaScript', 'React', 'Node.js'],
      missingMustHaveSkills: [],
      missingGoodToHaveSkills: ['TypeScript'],
      status: 'shortlisted'
    })
    
    await application.save()
    console.log('✅ Test shortlisted application created:', application._id)
    
    // Create a screened application
    const screenedApp = new Application({
      candidate: candidate._id,
      job: job._id,
      organizationId: job.organizationId,
      resumePath: 'resumes/test-resume2.pdf',
      matchScore: 75,
      matchingSkills: ['JavaScript', 'Node.js'],
      missingMustHaveSkills: ['React'],
      missingGoodToHaveSkills: ['TypeScript', 'Python'],
      status: 'screened'
    })
    
    await screenedApp.save()
    console.log('✅ Test screened application created:', screenedApp._id)
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await mongoose.disconnect()
  }
}

createTestApp()
