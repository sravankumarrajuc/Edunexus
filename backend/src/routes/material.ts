import { Router } from "express";
import { protect, authorize } from "../middleware/auth.ts";
import {
    createMaterial,
    getMaterials,
    getMyMaterials,
    updateMaterial,
    incrementDownload,
    incrementView,
    deleteMaterial,
} from "../controllers/material.ts";

const router = Router();
router.use(protect);

router.post("/", authorize(["admin", "teacher"]), createMaterial);
router.get("/", getMaterials);
router.get("/my-materials", authorize(["admin", "teacher"]), getMyMaterials);
router.patch("/:id", authorize(["admin", "teacher"]), updateMaterial);
router.post("/:id/download", incrementDownload);
router.post("/:id/view", incrementView);
router.delete("/:id", authorize(["admin", "teacher"]), deleteMaterial);

export default router;
