import express from "express";
import { create, readByServiceId, readById, update, remove, bulkUpdate } from "../controllers/service_price.controller";
import { authenticateToken, optionalAuth } from "../middleware/autherizeToken";

const router = express.Router();

// Get all price options for a service (public route)
router.get("/:categoryId/service/:serviceId/prices", optionalAuth, readByServiceId);

// Get a specific price option (public route)
router.get("/:categoryId/service/:serviceId/price/:priceId", optionalAuth, readById);

// Protected routes - require authentication

// Create a new price option for a service
router.post("/:categoryId/service/:serviceId/price", authenticateToken, create);

// Update a specific price option
router.put("/:categoryId/service/:serviceId/price/:priceId", authenticateToken, update);

// Delete a specific price option
router.delete("/:categoryId/service/:serviceId/price/:priceId", authenticateToken, remove);

// Bulk update all price options for a service
router.put("/:categoryId/service/:serviceId/prices", authenticateToken, bulkUpdate);

export default router;