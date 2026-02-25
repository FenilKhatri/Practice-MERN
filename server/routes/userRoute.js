import express from "express";
import { userLoginController, userRegisterController } from "../controller/userController.js";
import addToCart from "../controller/cartController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import userOrders from "../controller/userOrderController.js";
import updateCartQuantity from "../controller/updateCartQuantity.js";

const userRouter = express.Router();

userRouter.post("/register", userRegisterController);
userRouter.post("/login", userLoginController);
userRouter.post("/cart/:id", authMiddleware, addToCart);
userRouter.get("/orders", authMiddleware, userOrders);
userRouter.patch("/orders/quantity", authMiddleware, updateCartQuantity);

export default userRouter;