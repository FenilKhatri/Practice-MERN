import AddToCart from "../model/AddToCart.js";
import User from "../model/User.js";

const userOrders = async (req, res) => {
  try {
    const userId = req.user?._id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    const orders = await AddToCart.findOne({userId}).populate("items.productId", "productName productPrice productImage");
    if(!orders) {
        return res.status(404).json({
            message: "No product found! Please purchase at least one product."
        });
    };

    return res.status(200).json({
      message: "Orders found!",
      user,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

export default userOrders;
