import AddToCart from "../model/AddToCart.js";

const updateCartQuantity = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { productId, action } = req.body; // action: "inc" | "dec"

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!productId || !["inc", "dec"].includes(action)) {
      return res.status(400).json({ message: "productId and valid action required" });
    }

    const cart = await AddToCart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found!" });
    }

    const idx = cart.items.findIndex(
      (i) => i.productId.toString() === productId.toString()
    );

    if (idx === -1) {
      return res.status(404).json({ message: "Product not found in cart!" });
    }

    // update quantity
    if (action === "inc") cart.items[idx].quantity += 1;
    if (action === "dec") cart.items[idx].quantity -= 1;

    // if quantity <= 0 remove product
    if (cart.items[idx].quantity <= 0) {
      cart.items.splice(idx, 1);
    }

    // ✅ Recalculate totalAmount (reliable way)
    await cart.populate("items.productId", "productPrice");
    cart.totalAmount = cart.items.reduce((sum, item) => {
      const price = Number(item?.productId?.productPrice) || 0;
      return sum + price * (Number(item?.quantity) || 0);
    }, 0);

    await cart.save();

    return res.status(200).json({
      message: "Cart updated!",
      orders: cart,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

export default updateCartQuantity;