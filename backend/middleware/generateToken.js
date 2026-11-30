const jwt=require('jsonwebtoken');
const generateToken=(user)=>{
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }
    const payload={
        id:user._id,
        role:user.role
    };
    const token=jwt.sign(payload,process.env.JWT_SECRET,{
        expiresIn:'7d'})
    return token;
};
module.exports={generateToken};













































// Jab student login karta hai, tumhare authController.js mein password verify hone ke baad token generate karna hota hai. isliye export