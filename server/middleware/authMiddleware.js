import jwt from "jsonwebtoken";
import User from "../model/User.js";

const authMiddleware = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if(!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "No token provided!",
            });
        };
        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

        const user = await User.findById(decoded.id);
        if(!user) {
            return res.status(404).json({
                message: "User not found!",
            });
        };
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized!",
            error: error.message,
        })
    }
};

export default authMiddleware;