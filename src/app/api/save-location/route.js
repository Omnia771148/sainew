// app/api/locations/route.js
import { MongoClient } from "mongodb";

const uri = "mongodb+srv://saikrishna:klrahul%40143@cluster0.pafof75.mongodb.net/myDatabase?retryWrites=true&w=majority&appName=Cluster0&tls=true";

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri);
  global._mongoClientPromise = client.connect();
}

clientPromise = global._mongoClientPromise;

export async function POST(req) {
  try {
    const { url } = await req.json();

    const client = await clientPromise;
    const db = client.db("myDatabase");
    const collection = db.collection("locations");

    await collection.insertOne({ url, createdAt: new Date() });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("MongoDB Error:", error);
    return new Response(JSON.stringify({ error: "Failed to save" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
