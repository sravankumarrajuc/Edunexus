import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Fee document
export interface IFee extends Document {
    student: mongoose.Types.ObjectId;
    class: mongoose.Types.ObjectId;
    academicYear: mongoose.Types.ObjectId;
    feeType: "tuition" | "transport" | "library" | "hostel" | "exam" | "activity" | "other";
    description: string;
    amount: number;
    dueDate: Date;
    status: "pending" | "partial" | "paid" | "overdue" | "waived";
    paidAmount: number;
    payments: {
        amount: number;
        paymentDate: Date;
        paymentMethod: "cash" | "bank_transfer" | "online" | "cheque";
        transactionId?: string;
        receivedBy?: mongoose.Types.ObjectId;
    }[];
    waiver?: {
        reason: string;
        amount: number;
        approvedBy: mongoose.Types.ObjectId;
        approvedAt: Date;
    };
    lateFee?: {
        percentage: number;
        amount: number;
        appliedAt?: Date;
    };
    createdAt: Date;
    updatedAt: Date;
}

// Fee Schema
const FeeSchema = new Schema<IFee>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        class: {
            type: Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        academicYear: {
            type: Schema.Types.ObjectId,
            ref: "AcademicYear",
            required: true,
        },
        feeType: {
            type: String,
            enum: ["tuition", "transport", "library", "hostel", "exam", "activity", "other"],
            required: true,
        },
        description: {
            type: String,
            required: true,
            maxlength: 200,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "partial", "paid", "overdue", "waived"],
            default: "pending",
        },
        paidAmount: {
            type: Number,
            default: 0,
            min: 0,
        },
        payments: [
            {
                amount: {
                    type: Number,
                    required: true,
                },
                paymentDate: {
                    type: Date,
                    default: Date.now,
                },
                paymentMethod: {
                    type: String,
                    enum: ["cash", "bank_transfer", "online", "cheque"],
                },
                transactionId: {
                    type: String,
                },
                receivedBy: {
                    type: Schema.Types.ObjectId,
                    ref: "User",
                },
            },
        ],
        waiver: {
            reason: String,
            amount: Number,
            approvedBy: {
                type: Schema.Types.ObjectId,
                ref: "User",
            },
            approvedAt: Date,
        },
        lateFee: {
            percentage: {
                type: Number,
                min: 0,
                max: 100,
            },
            amount: {
                type: Number,
                default: 0,
            },
            appliedAt: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
FeeSchema.index({ student: 1, academicYear: 1 });
FeeSchema.index({ status: 1, dueDate: 1 });
FeeSchema.index({ class: 1, academicYear: 1 });
FeeSchema.index({ feeType: 1, academicYear: 1 });

// Pre-save hook to update status based on paid amount
FeeSchema.pre("save", function (next) {
    if (this.isModified("paidAmount") || this.isNew) {
        if (this.waiver && this.waiver.amount) {
            this.status = "waived";
        } else if (this.paidAmount >= this.amount) {
            this.status = "paid";
        } else if (this.paidAmount > 0) {
            this.status = "partial";
        } else if (new Date() > this.dueDate) {
            this.status = "overdue";
        } else {
            this.status = "pending";
        }
    }
    next();
});

const Fee: Model<IFee> =
    mongoose.models.Fee || mongoose.model<IFee>("Fee", FeeSchema);

export default Fee;
