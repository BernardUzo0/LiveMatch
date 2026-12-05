import mongoose from "mongoose";

// store written collaboration pitches
const pitchSchema = new mongoose.Schema(
  {
    senderId: {
      type: String,
      required: true,
      trim: true
    },
    recipientId: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000
    },
    status: {
      type: String,
      enum: ["pending"],
      default: "pending"
    },
    demo: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: "collaboration_pitches"
  }
);

// help the inbox and sent searches
pitchSchema.index({ recipientId: 1, createdAt: -1 });
pitchSchema.index({ senderId: 1, createdAt: -1 });

export default mongoose.model("CollaborationPitch", pitchSchema);
