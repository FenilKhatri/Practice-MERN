import express from "express";
import { forgotPassword, updateProfile, userLoginController, userProfile, userRegisterController } from "../controller/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import updateCartQuantity from "../controller/updateCartQuantity.js";
import { allProducts } from "../controller/adminController.js";

const userRouter = express.Router();

userRouter.post("/register", userRegisterController);
userRouter.post("/login", userLoginController);
userRouter.patch("/orders/quantity", authMiddleware, updateCartQuantity);
userRouter.post("/product", allProducts);
userRouter.get("/profile",authMiddleware, userProfile);
userRouter.patch("/update-profile",authMiddleware, updateProfile);
userRouter.patch("/forgot-password", authMiddleware, forgotPassword);

export default userRouter;