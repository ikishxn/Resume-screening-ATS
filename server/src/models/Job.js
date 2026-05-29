import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    mustHaveSkills: [{ type: String }],
    goodToHaveSkills: [{ type: String }],
    status: {
      type: String,
      enum: ['draft', 'open', 'closed'],
      default: 'open',
    },
    organizationId: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
)

const Job = mongoose.model('Job', jobSchema)

export default Job

