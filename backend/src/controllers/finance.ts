import { type Request, type Response } from "express";
import mongoose from "mongoose";
import Fee from "../models/fee.ts";
import Expense from "../models/expense.ts";
import Salary from "../models/salary.ts";
import { logActivity } from "../utils/activitieslog.ts";

// ==================== FEE CONTROLLERS ====================

// @desc    Create a fee
// @route   POST /api/finance/fees
// @access  Private/Admin
export const createFee = async (req: Request, res: Response) => {
    try {
        const { student, class: classId, academicYear, feeType, description, amount, dueDate } = req.body;

        const fee = await Fee.create({
            student,
            class: classId,
            academicYear,
            feeType,
            description,
            amount,
            dueDate,
        });

        await logActivity({
            userId: (req as any).user._id,
            action: `Created fee for student ${student}`,
        });

        res.status(201).json(fee);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get fees for a student
// @route   GET /api/finance/fees/student/:studentId
// @access  Private/Parent/Admin
export const getStudentFees = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;
        const { status } = req.query;

        const query: any = { student: studentId };
        if (status) query.status = status;

        const fees = await Fee.find(query).sort({ dueDate: 1 });
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get all fees (admin)
// @route   GET /api/finance/fees
// @access  Private/Admin
export const getAllFees = async (req: Request, res: Response) => {
    try {
        const { status, classId, academicYear } = req.query;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const query: any = {};
        if (status) query.status = status;
        if (classId) query.class = classId;
        if (academicYear) query.academicYear = academicYear;

        const [total, fees] = await Promise.all([
            Fee.countDocuments(query),
            Fee.find(query)
                .populate("student", "name email")
                .populate("class", "name")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
        ]);

        res.json({
            fees,
            pagination: { total, page, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Record fee payment
// @route   POST /api/finance/fees/:id/pay
// @access  Private/Admin
export const payFee = async (req: Request, res: Response) => {
    try {
        const { amount, paymentMethod, transactionId } = req.body;
        const fee = await Fee.findById(req.params.id);

        if (!fee) {
            res.status(404).json({ message: "Fee not found" });
            return;
        }

        fee.payments.push({
            amount,
            paymentDate: new Date(),
            paymentMethod,
            transactionId,
            receivedBy: (req as any).user._id,
        });
        fee.paidAmount += amount;
        await fee.save();

        await logActivity({
            userId: (req as any).user._id,
            action: `Recorded payment of ${amount} for fee ${fee._id}`,
        });

        res.json(fee);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get fee collection report
// @route   GET /api/finance/fees/report
// @access  Private/Admin
export const getFeeReport = async (req: Request, res: Response) => {
    try {
        const { academicYear, classId } = req.query;

        const matchStage: any = {};
        if (academicYear) matchStage.academicYear = new mongoose.Types.ObjectId(academicYear as string);
        if (classId) matchStage.class = new mongoose.Types.ObjectId(classId as string);

        const report = await Fee.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$feeType",
                    totalAmount: { $sum: "$amount" },
                    paidAmount: { $sum: "$paidAmount" },
                    pendingAmount: { $sum: { $subtract: ["$amount", "$paidAmount"] } },
                    count: { $sum: 1 },
                },
            },
        ]);

        const summary = await Fee.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalFees: { $sum: "$amount" },
                    totalPaid: { $sum: "$paidAmount" },
                    totalPending: { $sum: { $subtract: ["$amount", "$paidAmount"] } },
                },
            },
        ]);

        res.json({ byType: report, summary: summary[0] });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// ==================== EXPENSE CONTROLLERS ====================

// @desc    Create an expense
// @route   POST /api/finance/expenses
// @access  Private/Admin
export const createExpense = async (req: Request, res: Response) => {
    try {
        const { academicYear, category, description, amount, date, vendor, invoiceNumber } = req.body;

        const expense = await Expense.create({
            academicYear,
            category,
            description,
            amount,
            date,
            vendor,
            invoiceNumber,
            createdBy: (req as any).user._id,
        });

        await logActivity({
            userId: (req as any).user._id,
            action: `Created expense: ${description}`,
        });

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get all expenses
// @route   GET /api/finance/expenses
// @access  Private/Admin
export const getExpenses = async (req: Request, res: Response) => {
    try {
        const { category, status, academicYear } = req.query;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const query: any = {};
        if (category) query.category = category;
        if (status) query.status = status;
        if (academicYear) query.academicYear = academicYear;

        const [total, expenses] = await Promise.all([
            Expense.countDocuments(query),
            Expense.find(query)
                .populate("createdBy", "name")
                .sort({ date: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
        ]);

        res.json({
            expenses,
            pagination: { total, page, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get expense report
// @route   GET /api/finance/expenses/report
// @access  Private/Admin
export const getExpenseReport = async (req: Request, res: Response) => {
    try {
        const { academicYear } = req.query;

        const matchStage: any = {};
        if (academicYear) matchStage.academicYear = new mongoose.Types.ObjectId(academicYear as string);

        const report = await Expense.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$category",
                    totalAmount: { $sum: "$amount" },
                    count: { $sum: 1 },
                },
            },
        ]);

        const summary = await Expense.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalExpenses: { $sum: "$amount" },
                },
            },
        ]);

        res.json({ byCategory: report, summary: summary[0] });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// ==================== SALARY CONTROLLERS ====================

// @desc    Create salary slip
// @route   POST /api/finance/salary
// @access  Private/Admin
export const createSalary = async (req: Request, res: Response) => {
    try {
        const { teacher, academicYear, month, year, basicSalary, allowances, deductions, tax } = req.body;

        const salary = await Salary.create({
            teacher,
            academicYear,
            month,
            year,
            basicSalary,
            allowances,
            deductions,
            tax,
        });

        await logActivity({
            userId: (req as any).user._id,
            action: `Created salary slip for teacher ${teacher}`,
        });

        res.status(201).json(salary);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get teacher salaries
// @route   GET /api/finance/salary/teacher/:teacherId
// @access  Private/Admin/Teacher
export const getTeacherSalaries = async (req: Request, res: Response) => {
    try {
        const { teacherId } = req.params;
        const { academicYear } = req.query;

        const query: any = { teacher: teacherId };
        if (academicYear) query.academicYear = academicYear;

        const salaries = await Salary.find(query).sort({ year: -1, month: -1 });
        res.json(salaries);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get all salaries
// @route   GET /api/finance/salary
// @access  Private/Admin
export const getAllSalaries = async (req: Request, res: Response) => {
    try {
        const { status, academicYear } = req.query;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const query: any = {};
        if (status) query.status = status;
        if (academicYear) query.academicYear = academicYear;

        const [total, salaries] = await Promise.all([
            Salary.countDocuments(query),
            Salary.find(query)
                .populate("teacher", "name email")
                .sort({ year: -1, month: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
        ]);

        res.json({
            salaries,
            pagination: { total, page, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Approve and pay salary
// @route   PATCH /api/finance/salary/:id/pay
// @access  Private/Admin
export const paySalary = async (req: Request, res: Response) => {
    try {
        const { paymentMethod, transactionId } = req.body;
        const salary = await Salary.findById(req.params.id);

        if (!salary) {
            res.status(404).json({ message: "Salary not found" });
            return;
        }

        salary.status = "paid";
        salary.paymentDate = new Date();
        salary.paymentMethod = paymentMethod;
        salary.transactionId = transactionId;
        salary.approvedBy = (req as any).user._id;
        salary.approvedAt = new Date();
        await salary.save();

        await logActivity({
            userId: (req as any).user._id,
            action: `Paid salary to teacher ${salary.teacher.toString()}`,
        });

        res.json(salary);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};
