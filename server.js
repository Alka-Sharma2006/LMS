require("dotenv").config();
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const express=require("express");
const mongoose=require("mongoose");
const app=express();
app.use(express.json());//middleware -parse incoming json to req.body

// Debug middleware: har incoming request terminal mein print hogi


app.use('/api/auth', require('./Routes/authRoutes'));
app.get("/",(req,res)=>{   //root route
    res.send("Auth Server is Running!");
});
mongoose.connect(process.env.MONGO_URI)//connect with mongo db
.then(()=>{
    console.log("Mongo Db Connected");
    app.listen(process.env.PORT||5000,()=>{
        console.log(`server is running on port ${process.env.PORT||5000}`);
    });
})
.catch((error)=>{
    console.log("MongoDB Connection Error:",error.message);
});