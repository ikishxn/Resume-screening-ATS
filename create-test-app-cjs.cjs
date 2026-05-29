// This creates a test application using a mock file approach
const fs = require('fs')
const path = require('path')
const FormData = require('form-data')

async function createTestApplication() {
  try {
    // Create a simple text file to act as a resume
    const resumeContent = 'Test Resume - Skills: JavaScript, React, Node.js'
    const resumePath = path.join(__dirname, 'test-resume.txt')
    fs.writeFileSync(resumePath, resumeContent)
    
    // Get recruiter token
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'recruiter2@test.com',
        password: 'password123'
      })
    })
    
    const { token } = await loginResponse.json()
    console.log('✅ Got recruiter token')
    
    // Get job ID
    const jobsResponse = await fetch('http://localhost:5000/api/jobs', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    
    const jobs = await jobsResponse.json()
    const jobId = jobs[0]?._id
    
    if (!jobId) {
      console.log('❌ No jobs found')
      return
    }
    
    console.log('✅ Using job ID:', jobId)
    
    // Create form data for bulk upload
    const form = new FormData()
    form.append('resumes', fs.createReadStream(resumePath), 'test-resume.txt')
    form.append('requiredSkills', 'JavaScript,React,Node.js')
    
    // Upload resume
    const uploadResponse = await fetch(`http://localhost:5000/api/applications/jobs/${jobId}/bulk`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: form
    })
    
    if (uploadResponse.ok) {
      const applications = await uploadResponse.json()
      console.log('✅ Created test applications:', applications.length)
      
      // Now update one to shortlisted status
      if (applications.length > 0) {
        const updateResponse = await fetch(`http://localhost:5000/api/applications/${applications[0]._id}/status`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: 'shortlisted' })
        })
        
        if (updateResponse.ok) {
          console.log('✅ Updated application to shortlisted status')
        } else {
          console.log('❌ Failed to update status')
        }
      }
    } else {
      console.log('❌ Upload failed:', await uploadResponse.text())
    }
    
    // Clean up
    fs.unlinkSync(resumePath)
    
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

createTestApplication()
