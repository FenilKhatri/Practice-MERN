import mongoose from "mongoose"

const productSchema = new mongoose.Schema({
    productName: {
        type: String
    },
    productImage: {
        type: String
    },
    productDescription: {
        type: String
    },
    productPrice: {
        type: Number
    }
})

export default mongoose.model("Product", productSchema);