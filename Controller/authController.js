const Student = require("../models/Student");
const Faculty = require("../models/Faculty");
const { hashPassword, comparePassword } = require("../middleware/bcryptMiddleware");
const { generateToken } = require("../middleware/generateToken");

exports.registerStudent = async (req, res) => {
    console.log("REGISTER ROUTE HIT");
    try {
       
        const { name, email, password,phone,dob,gender,address,city,state,pincode,country,department,semester,enrollementNumber,admissionDate } = req.body;
        if (!name || !email || !password||!phone||!dob||!gender||!address||!city||!state||!pincode||!country||!department||!semester||!enrollementNumber||!admissionDate) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Please enter a valid name"
            });
        }

        if (typeof email != "string" || !email.trim()) {
            return res.status(400).json({
                message: "Please enter a valid email"
            })
        }
        if (typeof password != "string" || password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            })
        }
        const existingStudent = await Student.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingStudent) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }
        const hashedPassword=await hashPassword(password);
        const student = await Student.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            phone: phone.trim(),
            dob: dob,
            gender: gender.trim(),
            address: {
                line1: address.trim(),
                city: city.trim(),
                state: state.trim(),
                pincode: pincode.trim(),
                country: country.trim()
            },
            department: department.trim(),
            semester: String(semester),
            enrollementNumber: enrollementNumber.trim(),
            admissionDate: admissionDate
        });

        res.status(200).json({
            message: "All fields are valid student registered successfully",
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                phone: student.phone,
                dob: student.dob,
                gender: student.gender,
                address: student.address,
                enrollment_number: student.enrollment_number,
                department: student.department,
                semester: student.semester,
                admission_date: student.admission_date,
                status: student.status,
                role: student.role
            }
          
        })
    }
    catch (error) {
         console.log("REGISTER ERROR:", error);
    console.log("ERROR MESSAGE:", error.message);
        console.log(error);
        res.status(500).json({
            message: "Failed to register student"
        })
    }
};

exports.loginStudent = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }
        if (typeof email != "string" || !email.trim()) {
            return res.status(400).json({
                message: "Please enter a valid email"
            })
        }
        if (typeof password != "string" || password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            })
        }
        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");
        if (!student) {
    return res.status(401).json({
        message: "Invalid email or password"
    });
}
const isMatch = await comparePassword(password, student.password);
if (!isMatch) {
    return res.status(401).json({
        message: "Invalid email or password"
    });
}
const token = generateToken(student);
res.status(200).json({
    message: "Login successful",
    token,
    user: {
        id: student._id,
        name: student.name,
        email: student.email
    }
});
      
    }catch (error) {
        console.log("ERROR:",error);
        console.log("ERROR");
        res.status(500).json({
            message: "Internal server error"
        })
    }

}
exports.loginFaculty=async(req,res)=>{
    try{
        const{email,password}=req.body;// Request body se email aur password lena
        if(!email||!password){
            return res.status(400).json({
                message:"Email and password are required"
            })
        }
        //Email se faculty ko database mein find karna Schema mein password ki select:false setting hai,isliye login ke liye explicitly password select karna hai.
        const faculty = await Faculty.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");
        if(!faculty){
            return res.status(404).json({
                message:"Invalid email or password"
            })
        }
        // Existing bcrypt middleware se password compare karna
        const isPasswordCorrect = await comparePassword(password,faculty.password);
        if(!isPasswordCorrect){
            return res.status(401).json({
                message:"Invalid email or password"
            })
        }
//  Existing JWT middleware se token generate karna
        const token=generateToken(faculty);
//succesfull login response
        return res.status(200).json({
            message: "Faculty login successful",token,
            faculty: {id: faculty._id,name: faculty.name,email: faculty.email,employeeId: faculty.employeeId,specialization: faculty.specialization,department: faculty.department,experience: faculty.experience,role: faculty.role}
        });
        }
        catch (error) {
        console.error("Faculty Login Error:",error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

exports.getCurrentUser = async (req, res) => {
    try {
        const student = await Student.findById(req.user.id).select("-password");
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            })
        }
        res.status(200).json({
            message: "Current user",
            user: student
        });
    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        })
    }
}













// const student = await Student.createIska kaam hai naye student ka data MongoDB mein save karna
// Agar student.password available hi nahi hai, toh password verification sahi se nahi ho paayegi.





// new: true — updated student return karega.
// Toh req.params.id undefined hoga, kyunki route mein :id nahi hai.Kyunki current logged-in student ki ID authentication middleware se milni chahiye.  use this ----const id = req.user.id;
