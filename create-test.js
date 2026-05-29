import fetch from 'node-fetch'

async function createTestApp() {
  const recruiterToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5YjU4OTNmZmY2MDY5OTUyZDkzYjE4YyIsInJvbGUiOiJyZWNydWl0ZXIiLCJvcmdhbml6YXRpb25JZCI6Im9yZy10ZXN0LmNvbSIsImlhdCI6MTc3MzUwNDgzNiwiZXhwIjoxNzc0MTA5NjM2fQ.KiaM9sXHPKweXRVqpDjNASHzqr11c1WQKguYTlm6rDM'
  const jobId = '69b58965064ccbbf0b1e027a'
  
  try {
    // Create a test application directly via API
    const response = await fetch(`http://localhost:5000/api/applications/jobs/${jobId}/bulk`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${recruiterToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        candidates: [
          {
            name: 'Test Candidate',
            email: 'test@example.com',
            skills: ['JavaScript', 'React', 'Node.js'],
            resume: 'test-resume-content'
          }
        ]
      })
    })
    
    if (response.ok) {
      const data = await response.json()
      console.log('Test application created:', data)
    } else {
      console.error('Failed to create application:', await response.text())
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

createTestApp()
