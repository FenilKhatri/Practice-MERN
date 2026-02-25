import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    name: {
        type: String
    },
    email: {
        type: String
    },
    password: {
        type: String
    },
    phone: {
        type: String
    },
    role: {
        type: String,
        default: "user",
        enum: ['admin', 'user']
    }
})

export default mongoose.model("User", userSchema);