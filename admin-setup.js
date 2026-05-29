import express from 'express'
import User from './src/models/User.js'
import Job from './src/models/Job.js'
import Application from './src/models/Application.js'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, 'server', '.env') })

const app = express()
app.use(express.json())

// Create admin user endpoint
app.post('/create-admin', async (req, res) => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@skillsync.com' })
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin user already exists' })
    }
    
    // Create admin user
    const bcrypt = await import('bcrypt')
    const passwordHash = await bcrypt.hash('admin123', 10)
    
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
    res.status(500).json({ message: 'Internal server error' })
  } finally {
    await mongoose.disconnect()
  }
})

const PORT = 3002
app.listen(PORT, () => {
  console.log(`Admin setup server running on port ${PORT}`)
  console.log(`POST http://localhost:${PORT}/create-admin to create admin user`)
})
