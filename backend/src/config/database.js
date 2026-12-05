const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not configured; database-backed requests will be unavailable.");
    return;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.info("Connected to MongoDB.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message);
});

module.exports = { connectDatabase };
