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

// profile
const userProfile = async (req, res) => {
  try {
    // 1. Fetch userId
    const userId = req.user;
    if (!userId) {
      return res.status(400).json({
        message: "Invalid UserId!",
      });
    }

    // 2. Fetch user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    return res.status(200).json({
      message: "User found!",
      user: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

// update profile
const updateProfile = async (req, res) => {
  try {
    // 1. Fetch userId
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(400).json({
        message: "Invalid UserId!",
      });
    }

    // 2. Fetch user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found!",
      });
    }

    const { name, email } = req.body;
    user.name = name || user.name;
    user.email = email || user.email;

    await user.save();

    return res.status(200).json({
      message: "User profile updated!",
      user: {
        name: user.name,
        email: user.password,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal Server Error!", error: error.message });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(400).json({
        message: "Invalid User!",
      });
    }

    const { newPassword, confirmNewPassword } = req.body;

    if (!newPassword || !confirmNewPassword) {
      return res.status(400).json({
        message: "Please fill both fields!",
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        message: "Passwords do not match!",
      });
    }

    const passRegEx =
      /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(){}\[\]+\-*=]).{6,}$/;

    if (!passRegEx.test(newPassword)) {
      return res.status(400).json({
        message: "Weak credentials!",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      message: "Password changed successfully!",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error!",
      error: error.message,
    });
  }
};

export {
  userRegisterController,
  userLoginController,
  userProfile,
  updateProfile,
  forgotPassword,
};
