import express from "express";
import { allProducts } from "../controller/adminController.js";
import { productDetails } from "../controller/productController.js";

const productRouter = express.Router();

productRouter.get("/all-products", allProducts);
productRouter.get("/:productId", productDetails);

export default productRouter;