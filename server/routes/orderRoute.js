import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getMyOrders, getSingleOrder, placeOrder, verifyOrderPayment } from "../controller/orderController.js";

const orderRouter = express.Router();

// all order routes protected
orderRouter.use(authMiddleware);

// place order (COD or Razorpay)
orderRouter.post("/place", placeOrder);

// verify payment (Razorpay)
orderRouter.post("/verify", verifyOrderPayment);

// order history
orderRouter.get("/my", getMyOrders);

// single order
orderRouter.get("/:id", getSingleOrder);

export default orderRouter;