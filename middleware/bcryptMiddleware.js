const bcrypt=require('bcryptjs')
const hashPassword=async(password)=>{
    return await bcrypt.hash(password,10);
}
const comparePassword=async(password,hashedPassword)=>{
    // return await bcrypt.compare(password,hashedPassword);
        const ans=await bcrypt.compare(password,hashedPassword);
        console.log(ans);
        return ans;


}

module.exports={hashPassword,comparePassword};
