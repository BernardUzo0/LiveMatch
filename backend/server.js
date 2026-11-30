
import express from "express";
import cors from "cors";
import { readFileSync } from "node:fs";
import { recommend } from "../scripts/recommend.mjs";

const app = express();
const PORT = 5000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Load the synthetic creator dataset
const creators = JSON.parse(
  readFileSync(
    new URL("../data/livematch_synthetic_200_creators.json", import.meta.url),
    "utf8"
  )
);

// Check whether the backend is working
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "LiveMatch",
    creatorCount: creators.length
  });
});

// Return creator profiles
app.get("/api/creators", (req, res) => {
  res.json(creators);
});

// Calculate ranked creator recommendations
app.get("/api/recommendations/:creatorId", (req, res) => {
  const creator = creators.find(
    (item) => item.creatorId === req.params.creatorId
  );

  if (!creator) {
    return res.status(404).json({
      error: "Creator not found"
    });
  }

  const method =
    req.query.method === "jaccard" ? "jaccard" : "weighted";

  const matches = recommend(creator, creators, method, 5).map(
    (match) => {
      const profile = creators.find(
        (item) => item.creatorId === match.creatorId
      );

      return {
        ...match,
        displayName: profile?.displayName,
        contentType: profile?.contentType
      };
    }
  );

  res.json({
    creatorId: creator.creatorId,
    method,
    matches
  });
});

app.listen(PORT, () => {
  console.log(`LiveMatch backend running at http://localhost:${PORT}`);
});
