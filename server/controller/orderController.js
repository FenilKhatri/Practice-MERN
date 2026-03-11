import crypto from "crypto";
import Razorpay from "razorpay";
import Cart from "../model/Cart.js";
import Order from "../model/Order.js";
import Product from "../model/Product.js";

// helper: compute totals from cart items
const computeTotals = async (cartItems) => {
  // cartItems: [{ productId (populated or id), quantity }]
  let items = [];
  let subtotal = 0;

  for (const it of cartItems) {
    const qty = Number(it.quantity) || 0;
    if (qty <= 0) continue;

    // ensure we fetch product if not populated
    const product =
      typeof it.productId === "object" && it.productId?._id
        ? it.productId
        : await Product.findById(it.productId).select(
            "productName productPrice productImage"
          );

    if (!product) continue;

    const price = Number(product.productPrice) || 0;
    const lineTotal = price * qty;

    subtotal += lineTotal;

    items.push({
      productId: product._id,
      name: product.productName,
      price,
      image: product.productImage || "",
      quantity: qty,
      lineTotal,
    });
  }

  const shipping = subtotal > 999 ? 0 : 49;
  const totalAmount = subtotal + shipping;

  return { items, subtotal, shipping, totalAmount };
};

// POST /api/orders/place
// body: { method: "COD" | "RAZORPAY" }
export const placeOrder = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { method = "RAZORPAY" } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const cart = await Cart.findOne({ userId }).populate(
      "items.productId",
      "productName productPrice productImage"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty!" });
    }

    const { items, subtotal, shipping, totalAmount } = await computeTotals(
      cart.items
    );

    if (!items.length) {
      return res.status(400).json({ message: "No valid items found in cart!" });
    }

    // create order first
    const order = await Order.create({
      userId,
      items,
      subtotal,
      shipping,
      totalAmount,
      status: "PLACED",
      payment: {
        method,
        paid: method === "COD" ? false : false,
      },
    });

    // COD: clear cart now
    if (method === "COD") {
      cart.items = [];
      await cart.save();

      return res.status(201).json({
        message: "Order placed (COD)!",
        order,
      });
    }

    // RAZORPAY: create razorpay order and return it
    const instance = new Razorpay({
      key_id: process.env.KEY_ID,
      key_secret: process.env.KEY_SECRET,
    });

    const options = {
      amount: Math.round(Number(totalAmount) * 100), // paise
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    };

    const rzpOrder = await instance.orders.create(options);

    // store razorpay order id in our order
    order.payment.razorpay_order_id = rzpOrder.id;
    await order.save();

    return res.status(201).json({
      message: "Order created! Proceed to payment.",
      orderId: order._id,
      razorpayOrder: rzpOrder,
      totalAmount,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// POST /api/orders/verify
// body: { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }
export const verifyOrderPayment = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({ message: "Missing payment fields!" });
    }

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return res.status(404).json({ message: "Order not found!" });

    // verify signature
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto
      .createHmac("sha256", process.env.KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature!" });
    }

    // update order paid + save refs
    order.payment.paid = true;
    order.status = "PAID";
    order.payment.razorpay_order_id = razorpay_order_id;
    order.payment.razorpay_payment_id = razorpay_payment_id;
    order.payment.razorpay_signature = razorpay_signature;
    await order.save();

    // clear cart after successful payment
    const cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({ message: "Payment verified! Order confirmed.", order });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// GET /api/orders/my
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .select("-payment.razorpay_signature"); // don’t leak signature

    return res.status(200).json({ message: "Orders fetched!", orders });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};

// GET /api/orders/:id
export const getSingleOrder = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { id } = req.params;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const order = await Order.findOne({ _id: id, userId }).select(
      "-payment.razorpay_signature"
    );

    if (!order) return res.status(404).json({ message: "Order not found!" });

    return res.status(200).json({ message: "Order fetched!", order });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error!", error: error.message });
  }
};