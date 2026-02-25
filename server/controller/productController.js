import Product from "../model/Product.js";

const allProducts = async () => {
  try {
    const products = await Product.find();
    if (!products) {
      return resizeBy.status(404).json({
        message: "No products found!",
      });
    }

    return res.status(200).json({
      message: "Products found!",
      products,
    });
  } catch (error) {
    return resizeBy.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

const productDetails = async (req, res) => {
  try {
    const {productId} = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product not found!",
      });
    }
    return res.status(200).json({
      message: "Product found!",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

export { allProducts, productDetails };
