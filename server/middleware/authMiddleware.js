import User from "../model/User.js";
import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    console.log("AUTH HEADER:", header);

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "No token provided!",
      });
    }

    const token = header.split(" ")[1];
    console.log("TOKEN:", token);

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    console.log("DECODED:", decoded);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log("AUTH ERROR:", error.message);
    return res.status(401).json({
      message: "Unauthorized!",
      error: error.message,
    });
  }
};

export default authMiddleware;