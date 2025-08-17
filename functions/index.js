// functions/index.js
const functions = require("firebase-functions");
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Load Mongo URI from .env
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.warn("⚠️ Warning: MONGODB_URI is missing in .env file");
}

// Cache the client across warm invocations
let clientPromise;
if (!global._mongoClientPromise) {
  const client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;

// Route: POST /save-location
app.post("/save-location", async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ error: "url required" });

    const client = await clientPromise;
    const db = client.db("myDatabase"); // 👈 change DB name if needed
    const collection = db.collection("locations");

    await collection.insertOne({ url, createdAt: new Date() });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("❌ Error in /save-location:", error);
    return res.status(500).json({ error: "Failed to save" });
  }
});

// Export Express API
exports.api = functions.https.onRequest(app);
