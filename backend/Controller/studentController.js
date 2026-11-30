const Student = require("../models/Student");
const { hashPassword } = require("../middleware/bcryptMiddleware");
exports.getAllStudents = async (req, res) => {
    try{
        const students=await Student.find().select("-password");
        res.status(200).json({
            message:"All students",
            students
        });
    }catch(error){
        console.error("GET STUDENTS ERROR:", error);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.getStudentById = async (req, res) => {
    try{
        const {id}=req.params;
        if (req.user.role === "student" && req.user.id !== id) {
            return res.status(403).json({ message: "You can only access your own profile" });
        }
        const student=await Student.findById(id).select("-password");
        if(!student){
            return res.status(404).json({
                message:"Student not found"
            });
        }
        res.status(200).json({
            message:"Student by id",
            student
        });
    }catch(error){
        console.error("GET STUDENT ERROR:", error);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.createStudent = async (req, res) => {
    try{
        const { name,email,password,phone,
            dob,
            gender,
            address,
            enrollementNumber,
            enrollmentNumber,
            department,
            semester,
            admissionDate}=req.body;
        const normalizedEnrollment = (enrollementNumber || enrollmentNumber || "").trim();
        const addressData = typeof address === "object" ? address : {
            line1: address,
            city: req.body.city,
            state: req.body.state,
            pincode: req.body.pincode,
            country: req.body.country
        };
        if(!name||!email||!password||!phone||!dob||!gender||!addressData.line1||!addressData.city||!addressData.state||!addressData.pincode||!addressData.country||!normalizedEnrollment||!department||!semester||!admissionDate){
            return res.status(400).json({
                message:"All fields are required"
            });
        }
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters long" });
        }
        const normalizedEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ message: "Enter a valid email address" });
        }
        if (!/^[0-9+(). -]{7,20}$/.test(phone.trim())) {
            return res.status(400).json({ message: "Enter a valid phone number" });
        }
        //  Check duplicate email
        const existingStudent = await Student.findOne({
            $or: [
                { email: normalizedEmail },
                { phone: phone.trim() },
                { enrollementNumber: normalizedEnrollment }
            ]
        });
         if (existingStudent) {
            const field = existingStudent.email === normalizedEmail ? "Email"
                : existingStudent.phone === phone.trim() ? "Phone number"
                : "Enrollment number";
            return res.status(409).json({
                message: `${field} already registered`
            });
        }
        // Hash password
        const hashedPassword = await hashPassword(password);


//yha create hua student 
        const student=await Student.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            dob,
            gender,
            address: addressData,
            enrollementNumber: normalizedEnrollment,
            department,
            semester: String(semester),
            admissionDate,
            role: "student"
        });
        if(!student){
            return res.status(400).json({
                message:"Student not created"
            });
        }
        const safeStudent = student.toObject();
        delete safeStudent.password;
        res.status(201).json({
            message:"Student created",
            student: safeStudent
        });
    }catch(error){
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || {})[0];
            const messages = {
                email: "Email already registered",
                phone: "Phone number already registered",
                enrollementNumber: "Enrollment number already exists"
            };
            return res.status(409).json({ message: messages[field] || "Duplicate record" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: Object.values(error.errors)[0]?.message || "Validation failed" });
        }
        return res.status(500).json({ message:"Internal server error" });
    }
}

// exports.updateStudent = async (req, res) => {
//     try{
//         const {id}=req.params;
//         const {name,email}=req.body;
//         const student=await Student.findByIdAndUpdate(id,{name,email}, {new:true}).select("-Password");
//         if(!student){
//             return res.status(404).json({
//                 message:"Student not found"
//             });
//         }
//         res.status(200).json({
//             message:"Student updated",
//             student
//         });
//     }catch(error){
//         res.status(500).json({
//             message:"Internal server error"
//         })
//     }
// }
exports.updateStudent = async (req, res) => {
    try {
        let updateData = {};
        if (req.user.role === "student") {
            updateData = {
                name: req.body.name,
                phone: req.body.phone,
                dob: req.body.dob,
                gender: req.body.gender,
                address: req.body.address
            };
        }
        else if (req.user.role === "faculty" || req.user.role === "admin") {
            updateData = {
                name: req.body.name,
                email: req.body.email,
                phone: req.body.phone,
                dob: req.body.dob,
                gender: req.body.gender,
                address: req.body.address,
                enrollementNumber: req.body.enrollementNumber || req.body.enrollmentNumber,
                department: req.body.department,
                semester: req.body.semester,
                admissionDate: req.body.admissionDate,
                status: req.body.status
            };
        }
        else {
            return res.status(403).json({
                message: "Access denied"
            });
        }
        // Remove fields that were not provided ,$set mongoose meirf providede value ko hi update krega  
        Object.keys(updateData).forEach((key) => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });
        if (updateData.email !== undefined) {
            updateData.email = String(updateData.email).trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)) {
                return res.status(400).json({ message: "Enter a valid email address" });
            }
        }
        if (updateData.phone !== undefined) {
            updateData.phone = String(updateData.phone).trim();
            if (!/^[0-9+(). -]{7,20}$/.test(updateData.phone)) {
                return res.status(400).json({ message: "Enter a valid phone number" });
            }
        }
        if (updateData.enrollementNumber !== undefined) {
            updateData.enrollementNumber = String(updateData.enrollementNumber).trim();
        }
        if (updateData.department !== undefined) {
            updateData.department = String(updateData.department).trim();
        }
        if (updateData.semester !== undefined) {
            updateData.semester = String(updateData.semester);
        }
        if (
            updateData.address !== undefined &&
            (!updateData.address || typeof updateData.address !== "object" || Array.isArray(updateData.address))
        ) {
            return res.status(400).json({ message: "Address must be an object" });
        }
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: "No fields provided for update"
            });
        }
        const studentId = req.user.role === "student"? req.user.id: req.params.id;
        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select("-password");
        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        return res.status(200).json({
            message: "Student updated successfully",
            updatedStudent
        });
    } catch (error) {
        console.error("UPDATE STUDENT ERROR:", error);
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || {})[0];
            const messages = {
                email: "Email already registered",
                phone: "Phone number already registered",
                enrollementNumber: "Enrollment number already exists"
            };
            return res.status(409).json({ message: messages[field] || "Duplicate record" });
        }
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.name === "ValidationError"
                    ? Object.values(error.errors)[0]?.message || "Validation failed"
                    : "Invalid student data"
            });
        }
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
exports.deleteStudent = async (req, res) => {
    try{
        const {id}=req.params;
        const student=await Student.findByIdAndDelete(id);
        if(!student){
            return res.status(404).json({
                message:"Student not found"
            });
        }
        res.status(200).json({
            message:"Student deleted",
        });
    }catch(error){
        console.error("DELETE STUDENT ERROR:", error);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}