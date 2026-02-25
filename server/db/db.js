import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected!")
    } catch (error) {
        console.log("Failed to connect server!", error.message);
    }
};

export default connectDB;