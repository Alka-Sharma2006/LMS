const jwt=require('jsonwebtoken');
const generateToken=(user)=>{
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