import User from "../model/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// Register controller
const userRegisterController = async (req, res) => {
  try {
    // 1. Fetch requests
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "All fields are required!",
      });
    }

    const user = await User.findOne({ email });
    if (user) {
      return res.status(402).json({
        message: "User already exists!",
      });
    }

    const hashedPass = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPass,
      phone,
    });

    const token = jwt.sign(
      {
        id: newUser.id,
        name: newUser.name,
      },
      process.env.JWT_SECRET_KEY,
      {
        expiresIn: "7d",
      },
    );

    return res.status(200).json({
      message: "User registered successfully!",
      token,
      newUser,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error!",
      error: error.message,
    });
  }
};

// Login controller
const userLoginController = async (req, res) => {
  try {
    // 1. Fetch requests
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required!",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Wrong password!",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
      },
      process.env.JWT_SECRET_KEY,
      {
        expiresIn: "7d",
      },
    );

    return res.status(201).json({
      message: "User logged In successfully!",
      token,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error!",
      error: error.message,
    });
  }
};

export { userRegisterController, userLoginController };