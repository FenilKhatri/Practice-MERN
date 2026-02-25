import Product from "../model/Product.js"; 

const addProducts = async (req, res) => {
  try {
    const { productName, productDescription, productPrice } = req.body;
    const productImage = req.file;

    if (!productName || !productDescription || !productPrice) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    if (!productImage) {
      return res.status(400).json({ message: "Please upload image" });
    }

    const product = await Product.create({
      productName,
      productImage: productImage.filename,
      productDescription,
      productPrice,
    });

    return res.status(201).json({ message: "Product added!", product });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

const allProducts = async (req, res) => {

  const products = await Product.find();
  if(!products) {
    return res.status(404).json({
      message: "No product found!",
    });
  };

  return res.status(200).json({
    message: "Product found!",
    products,
  });

}

export { addProducts, allProducts };