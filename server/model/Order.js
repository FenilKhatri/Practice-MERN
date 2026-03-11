import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // snapshot fields (so order stays same even if product price/name changes)
    name: { type: String, required: true },
    price: { type: Number, required: true }, // rupees
    image: { type: String, default: "" },

    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true }, // rupees (price * qty)
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(arr) => arr.length > 0, "Order items are required"],
    },

    subtotal: { type: Number, required: true }, // rupees
    shipping: { type: Number, required: true, default: 0 }, // rupees
    totalAmount: { type: Number, required: true }, // rupees

    status: {
      type: String,
      enum: ["PLACED", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"],
      default: "PLACED",
    },

    payment: {
      method: {
        type: String,
        enum: ["COD", "RAZORPAY"],
        default: "RAZORPAY",
      },
      paid: { type: Boolean, default: false },

      // Razorpay references (optional)
      razorpay_order_id: { type: String, default: "" },
      razorpay_payment_id: { type: String, default: "" },
      razorpay_signature: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;