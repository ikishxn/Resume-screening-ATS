// Simple test to verify hire functionality works
fetch('http://localhost:5000/api/applications/all', {
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5YjU4OTNmZmY2MDY5OTUyZDkzYjE4YyIsInJvbGUiOiJyZWNydWl0ZXIiLCJvcmdhbml6YXRpb25JZCI6Im9yZy10ZXN0LmNvbSIsImlhdCI6MTc3MzUwNDgzNiwiZXhwIjoxNzc0MTA5NjM2fQ.KiaM9sXHPKweXRVqpDjNASHzqr11c1WQKguYTlm6rDM'
  }
})
.then(response => response.json())
.then(data => console.log('Applications count:', data.length))
.catch(error => console.error('Error:', error));
