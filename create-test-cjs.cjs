const mongoose = require('mongoose')
require('dotenv').config({ path: './server/.env' })

// Import models
const Application = require('./server/src/models/Application.js')
const User = require('./server/src/models/User.js')
const Job = require('./server/src/models/Job.js')

async function createTestApplication() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    // Get test data
    const job = await Job.findOne({ title: 'Software Engineer' })
    const candidate = await User.findOne({ email: 'candidate@test.com' })
    
    if (!job || !candidate) {
      console.log('Test data not found')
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
      status: 'shortlisted' // This is key for testing hire button
    })
    
    await application.save()
    console.log('Test shortlisted application created:', application._id)
    
    // Create another screened application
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
    console.log('Test screened application created:', screenedApp._id)
    
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.disconnect()
  }
}

createTestApplication()
