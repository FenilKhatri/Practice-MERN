import express from "express";
import { addProducts, allProducts } from "../controller/adminController.js";
import upload from "../helper/upload.js";

const adminRouter = express.Router();

adminRouter.post("/product", upload.single("productImage"), addProducts);
adminRouter.get("/all-product", allProducts);

export default adminRouter;