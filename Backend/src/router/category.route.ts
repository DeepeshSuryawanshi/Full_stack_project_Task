import express from "express";
import { create, readAll, update, remove } from "../controllers/categories.controllet";
import { authenticateToken, optionalAuth } from "../middleware/autherizeToken";

const router = express.Router();

// Get all categories (public route - no auth required)
// GET /categories
router.get("/", optionalAuth, readAll);

// Protected routes - require authentication
// Create a new category
// POST /categories
router.post("/", authenticateToken, create);

// Update a category
// PUT /categories/:categoryId
router.put("/:categoryId", authenticateToken, update);

// Delete a category (only if empty)
// DELETE /categories/:categoryId
router.delete("/:categoryId", authenticateToken, remove);

export default router;
