const Faculty = require("../models/Faculty");
const {hashPassword}=require("../middleware/bcryptMiddleware");
const {generateToken}=require("../middleware/generateToken");

exports.getAllFaculty = async (req, res) => {
    try{
        
        const faculty=await Faculty.find();
        if(faculty.length===0){
            return res.status(404).json({
                message:"No faculty found"
            });
        }
        res.status(200).json({
            message:"All faculty",
            faculty
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.getFacultyById = async (req, res) => {
    try{
        const {id}=req.params;
        const faculty=await Faculty.findById(id);
        if(!faculty){
            return res.status(404).json({
                message:"Faculty not found"
            });
        }
        res.status(200).json({
            message:"Faculty by id",
            faculty
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.createFaculty = async (req, res) => {
    try{
        const {name,email,password,employeeId,specialization,department,experience,role}=req.body;
        if(!name||!email||!password||!employeeId||!specialization||!department||experience=== undefined){
            return res.status(400).json({
                message:"All fields are required"
            });
        }
        const hashedPassword = await hashPassword(password);//hashing the password
        
        const faculty=await Faculty.create({name,email,password:hashedPassword,employeeId,specialization,department,experience,role});
    
        const facultyData = faculty.toObject();
        delete facultyData.password;
        return res.status(201).json({
            message: "Faculty created successfully",
            faculty: facultyData
        });
    }
    catch(error){
        console.log(error);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}


exports.updateFaculty = async (req, res) => {
    try{
        const {id}=req.params;
        const {name,email,password,employeeId,specialization,department,experience}=req.body;
        const updatedFaculty=await Faculty.findByIdAndUpdate(id,{name,email,password,employeeId,specialization,department,experience}, {new:true});
        if(!updatedFaculty){
            return res.status(404).json({
                message:"Faculty not found"
            });
        }
        res.status(200).json({
            message:"Faculty updated",
            faculty:updatedFaculty
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.deleteFaculty = async (req, res) => {
    try{
        const {id}=req.params;
        const faculty=await Faculty.findByIdAndDelete(id);
        if(!faculty){
            return res.status(404).json({
                message:"Faculty not found"
            });
        }
        res.status(200).json({
            message:"Faculty deleted",
            faculty
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}


// Postman se jo data bhejogi, woh req.body mein aayega. Destructuring se hum har field ko alag variable mein nikaal lete hain.