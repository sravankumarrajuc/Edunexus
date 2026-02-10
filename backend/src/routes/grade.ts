import { Router } from "express";
import { protect, authorize } from "../middleware/auth.ts";
import {
    createGrade,
    bulkCreateGrades,
    getStudentGrades,
    getClassGrades,
    updateGrade,
    getStudentGradeReport,
    deleteGrade,
} from "../controllers/grade.ts";

const router = Router();
router.use(protect);

router.post("/", authorize(["admin", "teacher"]), createGrade);
router.post("/bulk", authorize(["admin", "teacher"]), bulkCreateGrades);
router.get("/student/:studentId", authorize(["admin", "teacher", "parent"]), getStudentGrades);
router.get("/class/:classId", authorize(["admin", "teacher"]), getClassGrades);
router.patch("/:id", authorize(["admin", "teacher"]), updateGrade);
router.get("/report/student/:studentId", authorize(["admin", "teacher", "parent"]), getStudentGradeReport);
router.delete("/:id", authorize(["admin"]), deleteGrade);

export default router;
