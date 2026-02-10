import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Message document
export interface IMessage extends Document {
    sender: mongoose.Types.ObjectId;
    recipient: mongoose.Types.ObjectId;
    relatedStudent?: mongoose.Types.ObjectId; // For parent-teacher communication about specific student
    subject?: string;
    content: string;
    type: "direct" | "announcement" | "bulk";
    isRead: boolean;
    readAt?: Date;
    attachments?: {
        filename: string;
        url: string;
        type: string;
    }[];
    parentReadBy?: mongoose.Types.ObjectId; // If parent confirms reading
    createdAt: Date;
    updatedAt: Date;
}

// Message Schema
const MessageSchema = new Schema<IMessage>(
    {
        sender: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        recipient: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        relatedStudent: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        subject: {
            type: String,
            maxlength: 200,
        },
        content: {
            type: String,
            required: true,
            maxlength: 5000,
        },
        type: {
            type: String,
            enum: ["direct", "announcement", "bulk"],
            default: "direct",
        },
        isRead: {
            type: Boolean,
            default: false,
        },
        readAt: {
            type: Date,
        },
        attachments: [
            {
                filename: String,
                url: String,
                type: String,
            },
        ],
        parentReadBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
MessageSchema.index({ sender: 1, createdAt: -1 });
MessageSchema.index({ recipient: 1, createdAt: -1 });
MessageSchema.index({ relatedStudent: 1, createdAt: -1 });
MessageSchema.index({ sender: 1, recipient: 1 });

// Pre-save hook to set readAt
MessageSchema.pre("save", function (next) {
    if (this.isModified("isRead") && this.isRead && !this.readAt) {
        this.readAt = new Date();
    }
    next();
});

const Message: Model<IMessage> =
    mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);

export default Message;
