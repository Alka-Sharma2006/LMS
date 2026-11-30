// authorizeRoles ek function hai jo multiple allowed roles receive karega
const authorizeRoles = (...allowedRoles) => {

    // Ye actual middleware function return karega
    return (req, res, next) => {

        // Check kar rahe hain ki user logged in/authenticated hai ya nahiAgar req.user nahi hai toh user ki identity verify nahi hui hai
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }
       
        if (!allowedRoles.includes(req.user.role)) {

            // Agar role allowed nahi hai toh access deny kar denge
            return res.status(403).json({
                message: "You are not authorized to perform this action"
            });
        }
        // Agar user authenticated hai aur uska role allowed hai
        // toh request ko next middleware ya controller ke paas bhej denge
        next();
    };
};


module.exports = authorizeRoles;






 // Check kar rahe hain ki logged-in user ka role
        // allowedRoles array mein present hai ya nahi
        // includes() check karta hai ki value array mein exist karti hai ya nahi
        // ! ka matlab NOT hai, yani role allowed nahi hai
