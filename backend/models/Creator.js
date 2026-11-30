import mongoose from "mongoose";

const availabilitySchema = new mongoose.Schema({
  dayOfWeek: Number,
  startLocal: String,
  endLocal: String
}, { _id: false });

const creatorSchema = new mongoose.Schema({
  creatorId: {
    type: String,
    required: true,
    unique: true
  },
  displayName: String,
  dataOrigin: String,
  contentType: String,
  games: [String],
  irlTopics: [String],
  contentCategories: [String],
  languages: [String],
  timeZone: String,
  weeklyAvailability: [availabilitySchema],
  collaborationPreferences: [String],
  audienceBand: String,
  bio: String,
  discoveryOptIn: Boolean
}, {
  collection: "creators"
});

export default mongoose.model("Creator", creatorSchema);
