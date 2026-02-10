import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Salary document
export interface ISalary extends Document {
    teacher: mongoose.Types.ObjectId;
    academicYear: mongoose.Types.ObjectId;
    month: number; // 1-12
    year: number;
    basicSalary: number;
    allowances: {
        type: string;
        amount: number;
    }[];
    deductions: {
        type: string;
        amount: number;
    }[];
    grossSalary: number;
    netSalary: number;
    tax: number;
    status: "draft" | "pending" | "approved" | "paid";
    paymentDate?: Date;
    paymentMethod?: "bank_transfer" | "cash" | "cheque";
    transactionId?: string;
    approvedBy?: mongoose.Types.ObjectId;
    approvedAt?: Date;
    remarks?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Salary Schema
const SalarySchema = new Schema<ISalary>(
    {
        teacher: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        academicYear: {
            type: Schema.Types.ObjectId,
            ref: "AcademicYear",
            required: true,
        },
        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12,
        },
        year: {
            type: Number,
            required: true,
        },
        basicSalary: {
            type: Number,
            required: true,
            min: 0,
        },
        allowances: [
            {
                type: {
                    type: String,
                    maxlength: 50,
                },
                amount: {
                    type: Number,
                    min: 0,
                },
            },
        ],
        deductions: [
            {
                type: {
                    type: String,
                    maxlength: 50,
                },
                amount: {
                    type: Number,
                    min: 0,
                },
            },
        ],
        grossSalary: {
            type: Number,
            required: true,
            min: 0,
        },
        netSalary: {
            type: Number,
            required: true,
            min: 0,
        },
        tax: {
            type: Number,
            default: 0,
            min: 0,
        },
        status: {
            type: String,
            enum: ["draft", "pending", "approved", "paid"],
            default: "draft",
        },
        paymentDate: {
            type: Date,
        },
        paymentMethod: {
            type: String,
            enum: ["bank_transfer", "cash", "cheque"],
        },
        transactionId: {
            type: String,
        },
        approvedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        approvedAt: {
            type: Date,
        },
        remarks: {
            type: String,
            maxlength: 500,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
SalarySchema.index({ teacher: 1, academicYear: 1 });
SalarySchema.index({ academicYear: 1, month: 1, year: 1 });
SalarySchema.index({ status: 1 });

// Pre-save hook to calculate salaries
SalarySchema.pre("save", function (next) {
    const totalAllowances = this.allowances.reduce((sum, a) => sum + a.amount, 0);
    const totalDeductions = this.deductions.reduce((sum, d) => sum + d.amount, 0);
    this.grossSalary = this.basicSalary + totalAllowances;
    this.netSalary = this.grossSalary - totalDeductions - this.tax;
    next();
});

const Salary: Model<ISalary> =
    mongoose.models.Salary || mongoose.model<ISalary>("Salary", SalarySchema);

export default Salary;
