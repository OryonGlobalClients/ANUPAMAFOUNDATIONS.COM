import mongoose from "mongoose";
let isConnected = false;
export function isMongoConfigured() {
    const uri = process.env.MONGODB_URI?.trim();
    return Boolean(uri && !uri.includes("<user>"));
}
export async function connectDB() {
    if (!isMongoConfigured())
        return null;
    if (isConnected && mongoose.connection.readyState === 1) {
        return mongoose;
    }
    await mongoose.connect(process.env.MONGODB_URI);
    isConnected = true;
    return mongoose;
}
