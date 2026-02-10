import { Router } from "express";
import { protect, authorize } from "../middleware/auth.ts";
import {
    createFee,
    getStudentFees,
    getAllFees,
    payFee,
    getFeeReport,
    createExpense,
    getExpenses,
    getExpenseReport,
    createSalary,
    getTeacherSalaries,
    getAllSalaries,
    paySalary,
} from "../controllers/finance.ts";

const router = Router();
router.use(protect);

// Fee routes
router.post("/fees", authorize(["admin"]), createFee);
router.get("/fees/student/:studentId", authorize(["admin", "parent"]), getStudentFees);
router.get("/fees", authorize(["admin"]), getAllFees);
router.post("/fees/:id/pay", authorize(["admin"]), payFee);
router.get("/fees/report", authorize(["admin"]), getFeeReport);

// Expense routes
router.post("/expenses", authorize(["admin"]), createExpense);
router.get("/expenses", authorize(["admin"]), getExpenses);
router.get("/expenses/report", authorize(["admin"]), getExpenseReport);

// Salary routes
router.post("/salary", authorize(["admin"]), createSalary);
router.get("/salary/teacher/:teacherId", authorize(["admin", "teacher"]), getTeacherSalaries);
router.get("/salary", authorize(["admin"]), getAllSalaries);
router.patch("/salary/:id/pay", authorize(["admin"]), paySalary);

export default router;
