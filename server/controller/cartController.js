import Cart from "../model/Cart.js";
import Product from "../model/Product.js"; // ✅ make sure your Product model path/name matches

// GET /api/cart
export const getCart = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const cart = await Cart.findOne({ userId }).populate(
      "items.productId",
      "productName productPrice productImage"
    );

    return res.status(200).json({
      message: "Cart fetched!",
      cart: cart || { userId, items: [] },
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// POST /api/cart/add
export const addToCart = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { productId, quantity = 1 } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!productId) return res.status(400).json({ message: "productId is required" });

    const qty = Math.max(1, Number(quantity) || 1);

    // ensure product exists
    const product = await Product.findById(productId).select("_id");
    if (!product) return res.status(404).json({ message: "Product not found!" });

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = await Cart.create({
        userId,
        items: [{ productId, quantity: qty }],
      });
    } else {
      const idx = cart.items.findIndex(
        (it) => String(it.productId) === String(productId)
      );

      if (idx >= 0) {
        cart.items[idx].quantity += qty;
      } else {
        cart.items.push({ productId, quantity: qty });
      }
      await cart.save();
    }

    const populated = await Cart.findOne({ userId }).populate(
      "items.productId",
      "productName productPrice productImage"
    );

    return res.status(200).json({ message: "Added to cart!", cart: populated });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// PATCH /api/cart/quantity
// body: { productId, action: "inc" | "dec" }
export const updateCartQuantity = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { productId, action } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!productId || !action)
      return res.status(400).json({ message: "productId and action are required" });

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ message: "Cart not found!" });

    const idx = cart.items.findIndex(
      (it) => String(it.productId) === String(productId)
    );
    if (idx === -1) return res.status(404).json({ message: "Item not in cart!" });

    if (action === "inc") {
      cart.items[idx].quantity += 1;
    } else if (action === "dec") {
      cart.items[idx].quantity -= 1;
      if (cart.items[idx].quantity <= 0) {
        cart.items.splice(idx, 1);
      }
    } else {
      return res.status(400).json({ message: "action must be 'inc' or 'dec'" });
    }

    await cart.save();

    const populated = await Cart.findOne({ userId }).populate(
      "items.productId",
      "productName productPrice productImage"
    );

    return res.status(200).json({ message: "Cart updated!", cart: populated });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// DELETE /api/cart/remove/:productId
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { productId } = req.params;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!productId) return res.status(400).json({ message: "productId is required" });

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ message: "Cart not found!" });

    cart.items = cart.items.filter((it) => String(it.productId) !== String(productId));
    await cart.save();

    const populated = await Cart.findOne({ userId }).populate(
      "items.productId",
      "productName productPrice productImage"
    );

    return res.status(200).json({ message: "Item removed!", cart: populated });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// DELETE /api/cart/clear
export const clearCart = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(200).json({ message: "Cart already empty!", cart: { userId, items: [] } });

    cart.items = [];
    await cart.save();

    return res.status(200).json({ message: "Cart cleared!", cart });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};