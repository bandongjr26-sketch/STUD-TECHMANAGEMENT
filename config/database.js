const mongoose = require("mongoose");

const connectDB = async () => {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGO_URI is required. Add it to your environment configuration.");
    if (uri.includes("<db_password>") || uri.includes("<password>")) {
        throw new Error("Replace the password placeholder in MONGO_URI with your Atlas database user's password.");
    }
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
};

module.exports = connectDB;
