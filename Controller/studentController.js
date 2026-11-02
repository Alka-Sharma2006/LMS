const Student = require("../models/Student");
const { hashPassword, comparePassword } = require("../middleware/bcryptMiddleware");
exports.getAllStudents = async (req, res) => {
    try{
        const students=await Student.find();
        if(students.length===0){
            return res.status(404).json({
                message:"No students found",
                students:[]
            });
        }
        res.status(200).json({
            message:"All students",
            students
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}

exports.getStudentById = async (req, res) => {
    try{
        const {id}=req.params;
        const student=await Student.findById(id).select("-Password");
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
            department,
            semester,
            admissionDate}=req.body;
        if(!name||!email||!password||!phone||!dob||!gender||!address||!address.line1||!address.city||!address.pincode||!address.country||!enrollementNumber||!department||!semester||!admissionDate){
            return res.status(400).json({
                message:"All fields are required"
            });
        }
        //  Check duplicate email
        const existingStudent = await Student.findOne({
            email: email.trim().toLowerCase()
        });
         if (existingStudent) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }
        // Hash password
        const hashedPassword = await hashPassword(password);


//yha create hua student 
        const student=await Student.create({ name: name.trim(),email: email.trim().toLowerCase(),password: hashedPassword,phone: phone.trim(),dob,gender,address,enrollementNumber: enrollementNumber.trim(),department,semester,admissionDate});
        if(!student){
            return res.status(400).json({
                message:"Student not created"
            });
        }
        res.status(200).json({
            message:"Student created",
            student
        });
    }catch(error){
        console.log(error)
        return res.status(500).json({
            message:"Internal server error",
            error:error.message
        })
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
        else if (req.user.role === "faculty"||req.user.role=="admin") {
            updateData = {
                email: req.body.email,
                enrollment_number: req.body.enrollment_number,
                department: req.body.department,
                semester: req.body.semester,
                admission_date: req.body.admission_date,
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
        console.log("ERROR:",error)
        res.status(500).json({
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
            student
        });
    }catch(error){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}