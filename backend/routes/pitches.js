import express from "express";
import Creator from "../models/Creator.js";
import CollaborationPitch from "../models/CollaborationPitch.js";

const router = express.Router();

// keep the pitches feature in local demo mode only
router.use((req, res, next) => {
  if (process.env.DEMO_MODE !== "true") {
    return res.status(403).json({
      error: "demo pitches are disabled"
    });
  }

  next();
});

// only use ids from the fictional dataset
function isDemoId(value) {
  return typeof value === "string" && /^syn_\d{4}$/.test(value);
}

// check that a fictional creator exists
async function findDemoCreator(creatorId) {
  return Creator.findOne({
    creatorId,
    dataOrigin: "synthetic"
  }).lean();
}

// load received and sent pitches for the selected demo profile
router.get("/", async (req, res) => {
  try {
    const creatorId = req.query.creatorId;

    if (!isDemoId(creatorId)) {
      return res.status(400).json({ error: "invalid creator id" });
    }

    if (!(await findDemoCreator(creatorId))) {
      return res.status(404).json({ error: "creator not found" });
    }

    const [received, sent] = await Promise.all([
      CollaborationPitch.find({ recipientId: creatorId, demo: true })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      CollaborationPitch.find({ senderId: creatorId, demo: true })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()
    ]);

    return res.json({ received, sent });
  } catch (error) {
    console.error("pitch lookup failed:", error.message);
    return res.status(500).json({ error: "could not load pitches" });
  }
});

// save a new written pitch between fictional creators
router.post("/", async (req, res) => {
  try {
    const { senderId, recipientId, message } = req.body ?? {};

    if (!isDemoId(senderId) || !isDemoId(recipientId)) {
      return res.status(400).json({ error: "invalid creator id" });
    }

    if (senderId === recipientId) {
      return res.status(400).json({
        error: "you cannot send a pitch to yourself"
      });
    }

    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (cleanMessage.length < 10 || cleanMessage.length > 1000) {
      return res.status(400).json({
        error: "the pitch must be 10 to 1000 characters"
      });
    }

    const [sender, recipient] = await Promise.all([
      findDemoCreator(senderId),
      findDemoCreator(recipientId)
    ]);

    if (!sender || !recipient) {
      return res.status(404).json({ error: "creator not found" });
    }

    if (!recipient.discoveryOptIn) {
      return res.status(400).json({
        error: "this creator is not available for discovery"
      });
    }

    const pitch = await CollaborationPitch.create({
      senderId,
      recipientId,
      message: cleanMessage,
      demo: true
    });

    return res.status(201).json(pitch);
  } catch (error) {
    console.error("pitch creation failed:", error.message);
    return res.status(500).json({ error: "could not save the pitch" });
  }
});

export default router;
