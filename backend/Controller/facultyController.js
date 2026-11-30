const Faculty = require("../models/Faculty");
const {hashPassword}=require("../middleware/bcryptMiddleware");
const {generateToken}=require("../middleware/generateToken");

exports.getAllFaculty = async (req, res) => {
    try{
        const faculty=await Faculty.find().select("-password");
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
        const faculty=await Faculty.findById(id).select("-password");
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
        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({ message: "Only administrators can create faculty accounts" });
        }
        const {name,email,password,employeeId,specialization,department,experience}=req.body;
        if(!name||!email||!password||!employeeId||!specialization||!department||experience=== undefined){
            return res.status(400).json({
                message:"All fields are required"
            });
        }
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters long" });
        }
        const hashedPassword = await hashPassword(password);//hashing the password
        
        const faculty=await Faculty.create({name,email,password:hashedPassword,employeeId,specialization,department,experience,role:"faculty"});
    
        const facultyData = faculty.toObject();
        delete facultyData.password;
        return res.status(201).json({
            message: "Faculty created successfully",
            faculty: facultyData
        });
    }
    catch(error){
        console.log("CREATE FACULTY ERROR:", error);
        if(error.code===11000){
            const field=Object.keys(error.keyPattern||{})[0];
            const messages={email:"Email already registered",employeeId:"Employee ID already exists"};
            return res.status(409).json({message:messages[field]||"Duplicate record"});
        }
        res.status(500).json({
            message:"Internal server error"
        })
    }
}


exports.updateFaculty = async (req, res) => {
    try{
        const {id}=req.params;
        const {name,email,password,employeeId,specialization,department,experience,role}=req.body;
        const isAdmin = req.user?.role === "admin";
        const isSelfFaculty = req.user?.role === "faculty" && String(req.user.id) === String(id);
        if (!isAdmin && !isSelfFaculty) {
            return res.status(403).json({ message: "You can only update your own faculty profile" });
        }
        if (!isAdmin && (role !== undefined || password !== undefined)) {
            return res.status(403).json({ message: "Only administrators can change roles or passwords" });
        }
        if (role !== undefined && !["faculty", "admin"].includes(role)) {
            return res.status(400).json({ message: "Role must be faculty or admin" });
        }
        if (password !== undefined && (typeof password !== "string" || password.length < 8)) {
            return res.status(400).json({ message: "Password must be at least 8 characters long" });
        }

        const existingFaculty = await Faculty.findById(id).select("role");
        if (!existingFaculty) {
            return res.status(404).json({ message: "Faculty not found" });
        }
        if (existingFaculty.role === "admin" && role === "faculty") {
            const adminCount = await Faculty.countDocuments({ role: "admin" });
            if (adminCount <= 1) {
                return res.status(409).json({
                    message: "The last administrator cannot be demoted"
                });
            }
        }

        const updateData={};
        if(name!==undefined) updateData.name=name;
        if(email!==undefined) updateData.email=email;
        if(employeeId!==undefined) updateData.employeeId=employeeId;
        if(specialization!==undefined) updateData.specialization=specialization;
        if(department!==undefined) updateData.department=department;
        if(experience!==undefined) updateData.experience=experience;
        if(role!==undefined) updateData.role=role;
        // Only hash and update password if explicitly provided
        if(password){
            updateData.password=await hashPassword(password);
        }
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: "No faculty fields provided for update" });
        }
        const updatedFaculty=await Faculty.findByIdAndUpdate(id,{$set:updateData}, {new:true,runValidators:true}).select("-password");
        if(!updatedFaculty){
            return res.status(404).json({
                message:"Faculty not found"
            });
        }
        if (role !== undefined && role !== existingFaculty.role) {
            console.info("FACULTY ROLE UPDATED:", {
                actorId: req.user.id,
                facultyId: updatedFaculty._id.toString(),
                from: existingFaculty.role,
                to: updatedFaculty.role
            });
        }
        res.status(200).json({
            message:"Faculty updated",
            faculty:updatedFaculty
        });
    }catch(error){
        console.log("UPDATE FACULTY ERROR:",error);
        if(error.code===11000){
            const field=Object.keys(error.keyPattern||{})[0];
            return res.status(409).json({message: field==="email"?"Email already in use":"Duplicate value: "+field});
        }
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.name === "ValidationError"
                    ? Object.values(error.errors)[0]?.message || "Validation failed"
                    : "Invalid faculty data"
            });
        }
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.deleteFaculty = async (req, res) => {
    try{
        if (!req.user || req.user.role !== "admin") {
            return res.status(403).json({ message: "Only administrators can delete faculty accounts" });
        }
        const {id}=req.params;
        const existingFaculty=await Faculty.findById(id).select("role");
        if(!existingFaculty){
            return res.status(404).json({
                message:"Faculty not found"
            });
        }
        if(existingFaculty.role==="admin"){
            const adminCount=await Faculty.countDocuments({role:"admin"});
            if(adminCount<=1){
                return res.status(409).json({
                    message:"The last administrator cannot be deleted"
                });
            }
        }
        const deletedFaculty=await Faculty.findByIdAndDelete(id);
        if(!deletedFaculty){
            return res.status(404).json({
                message:"Faculty not found"
            });
        }
        res.status(200).json({
            message:"Faculty deleted"
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}


// Postman se jo data bhejogi, woh req.body mein aayega. Destructuring se hum har field ko alag variable mein nikaal lete hain.