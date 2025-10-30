// export_data.js
import mongoose from "mongoose";
import fs from "fs";

const uri = "mongodb+srv://RealEstate:RealEstate@realestate.n8dpbzv.mongodb.net/ScandiFans?retryWrites=true&w=majority&appName=RealEstate";

const dbName = "ScandiFans";

async function exportDatabase() {
  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
    console.log("✅ Connected to MongoDB Atlas");

    const collections = await mongoose.connection.db.listCollections().toArray();
    const data = {};

    for (const { name } of collections) {
      const docs = await mongoose.connection.db.collection(name).find({}).toArray();
      data[name] = docs;
      console.log(`📦 Exported ${docs.length} documents from ${name}`);
    }

    fs.writeFileSync(`./${dbName}_backup.json`, JSON.stringify(data, null, 2));
    console.log(`\n🎉 Backup complete! File saved as ${dbName}_backup.json`);
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

exportDatabase();
