
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const Faculty = require("../models/Faculty");
const validateToken = async (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "Server authentication is not configured"
            });
        }
        // Read token from HTTP-only cookie
        const token = req.cookies?.lms_token;
        if (!token) {
            return res.status(401).json({
                message: "Access denied. Token required."
            });
        }
        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        if (
            !decoded.id ||
            !["student", "faculty", "admin"].includes(decoded.role)
        ) {
            return res.status(401).json({
                message: "Invalid token payload"
            });
        }

        // Find account according to role
        const Account =
            decoded.role === "student" ? Student : Faculty;

        const account = await Account.findById(decoded.id)
            .select("role");

        if (!account) {
            return res.status(401).json({
                message: "Account no longer exists"
            });
        }

        // Verify current database role
        if (account.role !== decoded.role) {
            return res.status(403).json({
                message: "Role mismatch. Please login again."
            });
        }

        req.user = {
            id: account._id.toString(),
            role: account.role
        };

        next();

    } catch (error) {
        console.error("AUTHENTICATION ERROR:", error.message);

        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        return res.status(500).json({
            message: "Authentication verification failed"
        });
    }
};

module.exports = { validateToken };
