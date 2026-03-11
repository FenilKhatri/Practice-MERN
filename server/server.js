import express from "express";
import connectDB from "./db/db.js";
import dotenv from "dotenv";
import userRouter from "./routes/userRoute.js";
import adminRouter from "./routes/adminRoute.js";
import cors from "cors";
import dns from "dns";
import productRouter from "./routes/productRoute.js";
import paymentRoute from "./routes/paymentRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";

dotenv.config();
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
app.use("/api/admin", adminRouter);
app.use("/uploads", express.static("uploads"));
app.use("/api/payment", paymentRoute);
app.use("/api/cart", cartRouter)
app.use("/api/orders", orderRouter)

app.listen(PORT, () => {
  connectDB();
  console.log(`Server running at PORT: ${PORT}`);
});