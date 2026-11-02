const router = require('express').Router();
const {registerStudent:register,loginStudent:login,loginFaculty:facultyLogin,getCurrentUser:me,updateCurrentUser:updateProfile}=require('../Controller/authController');
const {validateToken}=require("../middleware/validateToken");
const authorizeRoles=require("../middleware/authorizeFaculty");

const { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require('../Controller/studentController');
const { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse } = require('../Controller/courseController');
const { getAllFaculty, getFacultyById, createFaculty, updateFaculty, deleteFaculty } = require('../Controller/facultyController');


//student CRUD
router.get("/students",getAllStudents)
router.get("/student/:id",getStudentById)
router.post("/students",validateToken,authorizeRoles("faculty","admin"),createStudent)
router.put("/me",validateToken,authorizeRoles("student"),updateStudent);
router.put("/student/:id",validateToken,authorizeRoles("faculty","admin"),updateStudent)

router.delete("/student/:id",validateToken,authorizeRoles("faculty","admin"),deleteStudent)

//course CRUD
router.get("/courses",getAllCourses)
router.get("/course/:id",getCourseById)
router.post("/course",validateToken,authorizeRoles("faculty","admin"),createCourse)
router.put("/course/:id",validateToken,authorizeRoles("student"),updateCourse)
router.delete("/course/:id",validateToken,authorizeRoles("faculty","admin"),deleteCourse)


//faculty CRUD
router.get("/faculty",getAllFaculty)
router.get("/faculty/:id",getFacultyById)
router.post("/faculty",createFaculty)
router.put("/faculty/:id",updateFaculty)
router.delete("/faculty/:id",deleteFaculty)

//Authentication ke liye  authentication routes
router.post('/register', register)
router.post('/login', login)
router.post("/faculty-login", facultyLogin);
router.get('/me',validateToken,me);
// router.put("/update",validateToken,updateProfile);

module.exports = router




// : authController se registerStudent naam ka function import karo, lekin apni file mein usko register naam se use karo.