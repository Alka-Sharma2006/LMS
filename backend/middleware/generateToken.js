
const jwt = require("jsonwebtoken");

const generateToken = (user) => {

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    if (!user || !user._id || !user.role) {
        throw new Error("Invalid user data for token generation");
    }

    const payload = {
        id: user._id.toString(),
        role: user.role
    };

    return jwt.sign(
        payload,
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );
};

module.exports = { generateToken };
