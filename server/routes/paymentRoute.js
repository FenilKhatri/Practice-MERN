import express from "express";
import crypto from "crypto";
import Razorpay from "razorpay";

const paymentRouter = express.Router();

// Order API
paymentRouter.post("/orders", async (req, res) => {
  try {
    const instance = new Razorpay({
      key_id: process.env.KEY_ID,
      key_secret: process.env.KEY_SECRET,
    });

    const options = {
      amount: Math.round(Number(req.body.amount)*100),
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    };

    instance.orders.create(options, (error, order) => {
      if (error) {
        return res.status(400).json({
          message: `Error occured ${error.message}`,
        });
      }
      return res.status(200).json({ 
        data: order, 
        message: "Order confirmed!",
      });
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
});

// Payment verify
paymentRouter.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      return res.status(200).json({
        message: "Payment Verified!",
      });
    } else {
      return res.status(400).json({
        message: "Invalied Payment!",
      });
    }
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
});

export default paymentRouter;
