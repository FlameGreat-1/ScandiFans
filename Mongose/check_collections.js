import mongoose from "mongoose";

const uri = "mongodb+srv://RealEstate:RealEstate@realestate.n8dpbzv.mongodb.net/ScandiFans?retryWrites=true&w=majority";

async function checkDatabase() {
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    const db = conn.connection.db;

    console.log(`\n📂 Connected to database: ${db.databaseName}\n`);

    const collections = await db.listCollections().toArray();
    if (collections.length === 0) {
      console.log("⚠️  No collections found in this database.");
    } else {
      console.log("📂 Available collections:");
      for (const c of collections) {
        const count = await db.collection(c.name).countDocuments();
        console.log(`- ${c.name}: ${count} documents`);
      }
    }

    await conn.disconnect();
    console.log("\n✅ Check complete.");
  } catch (err) {
    console.error("❌ Error checking collections:", err.message);
  }
}

checkDatabase();
