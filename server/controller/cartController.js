import AddToCart from "../model/AddToCart.js";
import Product from "../model/Product.js";
import User from "../model/User.js";

const addToCart = async (req, res) => {
  try {
    const userId = req.user?._id;
    const productId = req.params.id;

    // quantity from body, default 1
    const quantity = Math.max(1, Number(req.body.quantity) || 1);

    // 1) Validate user
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found!" });

    // 2) Validate product
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found!" });

    // 3) Get cart (if exists)
    let cart = await AddToCart.findOne({ userId });

    // 4) Create cart if not exists
    if (!cart) {
      cart = await AddToCart.create({
        userId,
        items: [{ productId, quantity }],
        totalAmount: Number(product.productPrice) * quantity,
      });

      // return populated cart
      const populated = await AddToCart.findById(cart._id).populate("items.productId");
      return res.status(200).json({ message: "Product added to cart!", cart: populated });
    }

    // 5) Cart exists → check if product already in cart
    const existingIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    if (existingIndex > -1) {
      // increase qty
      cart.items[existingIndex].quantity += quantity;
    } else {
      // add new product
      cart.items.push({ productId, quantity });
    }

    // 6) Save updated cart
    await cart.save();

    // 7) Populate and recalculate total
    cart = await AddToCart.findOne({ userId }).populate("items.productId");

    let total = 0;
    for (const item of cart.items) {
      const price = Number(item.productId?.productPrice) || 0;
      total += price * item.quantity;
    }

    cart.totalAmount = total;
    await cart.save();

    return res.status(200).json({ message: "Product added to cart!", cart });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

export default addToCart;