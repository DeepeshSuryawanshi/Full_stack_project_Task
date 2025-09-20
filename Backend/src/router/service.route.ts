import express from "express";
import { create, readByCategoryId, update, remove } from "../controllers/services.controller";
import { authenticateToken, optionalAuth } from "../middleware/autherizeToken";

const router = express.Router();

// GET /category/:categoryId/services
router.get("/:categoryId/services", optionalAuth, readByCategoryId);

// Protected routes - require authenticationS
// Create a new service in a category
// POST /category/:categoryId/service
router.post("/:categoryId/service", authenticateToken, create);

// Update a service in a category
// PUT /category/:categoryId/service/:serviceId
router.put("/:categoryId/service/:serviceId", authenticateToken, update);

// Delete a service from a category
// DELETE /category/:categoryId/service/:serviceId
router.delete("/:categoryId/service/:serviceId", authenticateToken, remove);

export default router;