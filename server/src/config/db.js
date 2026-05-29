import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    const mem = await MongoMemoryServer.create()
    const uri = mem.getUri()
    await mongoose.connect(uri, {
      dbName: process.env.MONGO_DB_NAME || 'resume_screening',
    })
    console.log('[DB] Connected to in-memory MongoDB')
    return
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME || 'resume_screening',
  })
}

export default connectDB
