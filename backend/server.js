require("dotenv").config();
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");
const cookieParser=require("cookie-parser");
const app=express();

const isProduction = process.env.NODE_ENV === "production";
if (isProduction && !process.env.FRONTEND_URL) {
    throw new Error("FRONTEND_URL must be set to the frontend origin in production");
}

const allowedOrigins = isProduction
    ? [process.env.FRONTEND_URL]
    : ["http://localhost:5173", "http://localhost:4173", process.env.FRONTEND_URL].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        callback(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
    methods: ["GET","POST","PUT","DELETE","OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json());//middleware -parse incoming json to req.body
app.use(cookieParser());

app.use('/api/auth', require('./Routes/authRoutes'));
app.get("/",(req,res)=>{   //root route
    res.send("Auth Server is Running!");
});
mongoose.connect(process.env.MONGO_URI)//connect with mongo db
.then(()=>{
    console.log("MongoDB Connected Successfully");
    app.listen(process.env.PORT||5000,()=>{
        console.log(`Server is running on port ${process.env.PORT||5000}`);
    });
})
.catch((error)=>{
    console.log("MongoDB Connection Error:",error.message);
});