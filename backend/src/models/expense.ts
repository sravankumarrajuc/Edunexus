import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Expense document
export interface IExpense extends Document {
    academicYear: mongoose.Types.ObjectId;
    category: "salary" | "utilities" | "maintenance" | "supplies" | "events" | "transport" | "food" | "other";
    description: string;
    amount: number;
    date: Date;
    vendor?: string;
    invoiceNumber?: string;
    receipt?: string; // URL to receipt file
    approvedBy?: mongoose.Types.ObjectId;
    status: "pending" | "approved" | "rejected" | "paid";
    paymentMethod?: "cash" | "bank_transfer" | "cheque";
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

// Expense Schema
const ExpenseSchema = new Schema<IExpense>(
    {
        academicYear: {
            type: Schema.Types.ObjectId,
            ref: "AcademicYear",
            required: true,
        },
        category: {
            type: String,
            enum: ["salary", "utilities", "maintenance", "supplies", "events", "transport", "food", "other"],
            required: true,
        },
        description: {
            type: String,
            required: true,
            maxlength: 500,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        date: {
            type: Date,
            required: true,
            default: Date.now,
        },
        vendor: {
            type: String,
            maxlength: 100,
        },
        invoiceNumber: {
            type: String,
            maxlength: 50,
        },
        receipt: {
            type: String,
        },
        approvedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "paid"],
            default: "pending",
        },
        paymentMethod: {
            type: String,
            enum: ["cash", "bank_transfer", "cheque"],
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
ExpenseSchema.index({ academicYear: 1, category: 1 });
ExpenseSchema.index({ status: 1, date: 1 });
ExpenseSchema.index({ date: 1 });

const Expense: Model<IExpense> =
    mongoose.models.Expense || mongoose.model<IExpense>("Expense", ExpenseSchema);

export default Expense;
