import { type Request, type Response } from "express";
import mongoose from "mongoose";
import Material from "../models/material.ts";
import { logActivity } from "../utils/activitieslog.ts";

// @desc    Create study material
// @route   POST /api/materials
// @access  Private/Teacher/Admin
export const createMaterial = async (req: Request, res: Response) => {
    try {
        const {
            title,
            description,
            subject,
            class: classId,
            academicYear,
            type,
            fileUrl,
            fileSize,
            externalLink,
            isPublic,
            tags,
        } = req.body;

        const material = await Material.create({
            title,
            description,
            subject,
            class: classId,
            academicYear,
            type,
            fileUrl,
            fileSize,
            externalLink,
            isPublic,
            tags,
            uploadedBy: (req as any).user._id,
        });

        await logActivity({
            userId: (req as any).user._id,
            action: `Uploaded study material: ${title}`,
        });

        res.status(201).json(material);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get materials for a class/subject
// @route   GET /api/materials
// @access  Private
export const getMaterials = async (req: Request, res: Response) => {
    try {
        const { subject, class: classId, status, type } = req.query;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const query: any = { status: "published" };
        if (subject) query.subject = subject;
        if (classId) query.class = classId;
        if (type) query.type = type;

        const [total, materials] = await Promise.all([
            Material.countDocuments(query),
            Material.find(query)
                .populate("subject", "name code")
                .populate("uploadedBy", "name")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
        ]);

        res.json({
            materials,
            pagination: { total, page, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get materials uploaded by teacher
// @route   GET /api/materials/my-materials
// @access  Private/Teacher
export const getMyMaterials = async (req: Request, res: Response) => {
    try {
        const { status } = req.query;
        const query: any = { uploadedBy: (req as any).user._id };
        if (status) query.status = status;

        const materials = await Material.find(query)
            .populate("subject", "name code")
            .populate("class", "name")
            .sort({ createdAt: -1 });

        res.json(materials);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Update material
// @route   PATCH /api/materials/:id
// @access  Private/Teacher/Admin
export const updateMaterial = async (req: Request, res: Response) => {
    try {
        const { title, description, tags, status } = req.body;
        const updated = await Material.findByIdAndUpdate(
            req.params.id,
            { title, description, tags, status },
            { new: true }
        );

        if (!updated) {
            res.status(404).json({ message: "Material not found" });
            return;
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Increment download count
// @route   POST /api/materials/:id/download
// @access  Private
export const incrementDownload = async (req: Request, res: Response) => {
    try {
        await Material.findByIdAndUpdate(req.params.id, { $inc: { downloadCount: 1 } });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Increment view count
// @route   POST /api/materials/:id/view
// @access  Private
export const incrementView = async (req: Request, res: Response) => {
    try {
        await Material.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Delete material
// @route   DELETE /api/materials/:id
// @access  Private/Teacher/Admin
export const deleteMaterial = async (req: Request, res: Response) => {
    try {
        const deleted = await Material.findByIdAndDelete(req.params.id);
        if (!deleted) {
            res.status(404).json({ message: "Material not found" });
            return;
        }
        await logActivity({
            userId: (req as any).user._id,
            action: `Deleted material: ${deleted.title}`,
        });
        res.json({ message: "Material deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};
