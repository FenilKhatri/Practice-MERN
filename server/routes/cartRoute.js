import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { addToCart, clearCart, getCart, removeFromCart, updateCartQuantity } from "../controller/cartController.js";

const cartRouter = express.Router();

// all cart routes protected
cartRouter.use(authMiddleware);

// GET cart
cartRouter.get("/", getCart);

// add product to cart
cartRouter.post("/add", addToCart);

// update quantity (inc/dec)
cartRouter.patch("/quantity", updateCartQuantity);

// remove item
cartRouter.delete("/remove/:productId", removeFromCart);

// clear cart
cartRouter.delete("/clear", clearCart);

export default cartRouter;