import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    organizationId: { type: String, required: true },
    resumePath: { type: String, required: true },
    matchScore: { type: Number, default: 0 },
    matchingSkills: [{ type: String }],
    missingMustHaveSkills: [{ type: String }],
    missingGoodToHaveSkills: [{ type: String }],
    status: {
      type: String,
      enum: ['applied', 'screened', 'shortlisted', 'rejected', 'hired'],
      default: 'applied',
    },
  },
  { timestamps: true },
)

const Application = mongoose.model('Application', applicationSchema)

export default Application

