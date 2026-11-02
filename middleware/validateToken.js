const jwt = require('jsonwebtoken');
const validateToken = (req, res, next) => {
    try {// // Authorization header get karna
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied. Token required.'
            });
        }
        //Bearer ke baad wala token extract karna
        const token = authHeader.split(' ')[1];
        //// Token verify karna
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            id:decoded.id,
            role:decoded.role
        };
        next();
    }
    catch (error) {
         console.error("TOKEN ERROR:", error.message);
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};
module.exports={validateToken};