import "dotenv/config";
import express from "express";
import cors from "cors";
import pitchesRouter from "./routes/pitches.js";

import Creator from "./models/Creator.js";
import { connectDB } from "./connectDB.js";
import { recommend } from "../scripts/recommend.mjs";

const app = express();
const PORT = process.env.PORT || 5000;

// allow the local and deployed frontend
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
// use the written pitch routes
app.use("/api/pitches", pitchesRouter);

// Health check
app.get("/api/health", async (req, res) => {
  try {
    const creatorCount = await Creator.countDocuments();

    res.json({
      status: "ok",
      app: "LiveMatch",
      creatorCount
    });
  } catch (error) {
    res.status(500).json({ error: "Database unavailable" });
  }
});

// Retrieve all creator profiles
app.get("/api/creators", async (req, res) => {
  try {
    const creators = await Creator.find()
      .select("-_id -__v")
      .lean();

    res.json(creators);
  } catch (error) {
    res.status(500).json({ error: "Could not load creators" });
  }
});

// Generate recommendations for a creator
app.get("/api/recommendations/:creatorId", async (req, res) => {
  try {
    const creator = await Creator.findOne({
      creatorId: req.params.creatorId
    }).lean();

    if (!creator) {
      return res.status(404).json({
        error: "Creator not found"
      });
    }

    const creators = await Creator.find({
      discoveryOptIn: true
    }).lean();

    const method =
      req.query.method === "jaccard" ? "jaccard" : "weighted";

    const matches = recommend(
      creator,
      creators,
      method,
      5
    );

    const profiles = new Map(
      creators.map((profile) => [
        profile.creatorId,
        profile
      ])
    );

    const results = matches.map((match) => ({
      ...match,
      displayName: profiles.get(match.creatorId)?.displayName,
      contentType: profiles.get(match.creatorId)?.contentType
    }));

    res.json({
      creatorId: creator.creatorId,
      method,
      matches: results
    });
  } catch (error) {
    console.error("Recommendation error:", error.message);
    res.status(500).json({
      error: "Could not generate recommendations"
    });
  }
});

// Start only after connecting to MongoDB
try {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`LiveMatch running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}
