import { Request, Response } from "express";
import { PrismaClient } from "../generated/prisma";

import dotenv from "dotenv";
dotenv.config();

// Prisma client
const prisma = new PrismaClient();

// Create a new service with optional initial price options
const create = async (req: Request, res: Response) => {
  const { categoryId } = req.params;
  const { type, price } = req.body;

  // Validate the request body
  if (!type) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Service type is required." 
    });
  }

  try {
    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!category) {
      return res.status(404).json({ 
        error: "Category not found",
        message: "Category not found." 
      });
    }

    // Check if service with same type already exists in this category
    const existingService = await prisma.service.findFirst({
      where: {
        category_id: Number(categoryId),
        type: type
      }
    });

    if (existingService) {
      return res.status(409).json({ 
        error: "Service already exists",
        message: `Service type "${type}" already exists in this category.` 
      });
    }

    // Create service data
    const serviceData: any = {
      type,
      category_id: Number(categoryId)
    };

    // If price options are provided, validate and include them
    if (price && Array.isArray(price) && price.length > 0) {
      // Validate price options
      for (const priceOption of price) {
        if (!priceOption.duration || !priceOption.type || !priceOption.price) {
          return res.status(400).json({ 
            error: "Validation error",
            message: "Each price option must have duration, type, and price." 
          });
        }
        if (typeof priceOption.duration !== 'number' || typeof priceOption.price !== 'number') {
          return res.status(400).json({ 
            error: "Validation error",
            message: "Duration and price must be numbers." 
          });
        }
        if (priceOption.duration <= 0 || priceOption.price <= 0) {
          return res.status(400).json({ 
            error: "Validation error",
            message: "Duration and price must be positive numbers." 
          });
        }
      }

      serviceData.price = {
        create: price.map((priceOption: any) => ({
          duration: priceOption.duration,
          type: priceOption.type,
          price: priceOption.price
        }))
      };
    }

    // Create the service
    const newService = await prisma.service.create({
      data: serviceData,
      include: {
        price: true,
        category: true
      }
    });

    res.status(201).json({ 
      message: "Service created successfully", 
      service: newService,
      note: price && price.length > 0 ? 
        "Service created with initial price options" : 
        "Service created without price options. Add price options using the price management endpoints."
    });
  } catch (error) {
    console.error("Error creating service:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to create service" 
    });
  }
};

// Get all services for a specific category
const readByCategoryId = async (req: Request, res: Response) => {
  const { categoryId } = req.params;

  try {
    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!category) {
      return res.status(404).json({ 
        error: "Category not found",
        message: "Category not found." 
      });
    }

    const services = await prisma.service.findMany({
      where: {
        category_id: Number(categoryId)
      },
      include: {
        price: {
          orderBy: [
            { duration: 'asc' },
            { price: 'asc' }
          ]
        },
        category: true
      }
    });

    res.status(200).json({ 
      message: "Services retrieved successfully", 
      data: services 
    });
  } catch (error) {
    console.error("Error fetching services:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to fetch services" 
    });
  }
};

// Update a service (type only, use price management endpoints for prices)
const update = async (req: Request, res: Response) => {
  const { categoryId, serviceId } = req.params;
  const { type } = req.body;

  // Validate the request body
  if (!type) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Service type is required." 
    });
  }

  try {
    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!category) {
      return res.status(404).json({ 
        error: "Category not found",
        message: "Category not found." 
      });
    }

    // Check if service exists and belongs to the category
    const existingService = await prisma.service.findFirst({
      where: {
        id: Number(serviceId),
        category_id: Number(categoryId)
      }
    });

    if (!existingService) {
      return res.status(404).json({ 
        error: "Service not found",
        message: "Service not found in this category." 
      });
    }

    // Check if another service with the same type already exists in this category
    const duplicateService = await prisma.service.findFirst({
      where: {
        category_id: Number(categoryId),
        type: type,
        id: { not: Number(serviceId) }
      }
    });

    if (duplicateService) {
      return res.status(409).json({ 
        error: "Service type already exists",
        message: `Service type "${type}" already exists in this category.` 
      });
    }

    // Update the service
    const updatedService = await prisma.service.update({
      where: { id: Number(serviceId) },
      data: { type },
      include: {
        price: {
          orderBy: [
            { duration: 'asc' },
            { price: 'asc' }
          ]
        },
        category: true
      }
    });

    res.status(200).json({ 
      message: "Service updated successfully", 
      service: updatedService,
      note: "Service type updated. Use price management endpoints to modify pricing options."
    });
  } catch (error) {
    console.error("Error updating service:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to update service" 
    });
  }
};

// Delete a service
const remove = async (req: Request, res: Response) => {
  const { categoryId, serviceId } = req.params;

  try {
    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!category) {
      return res.status(404).json({ 
        error: "Category not found",
        message: "Category not found." 
      });
    }

    // Check if service exists and belongs to the category
    const service = await prisma.service.findFirst({
      where: {
        id: Number(serviceId),
        category_id: Number(categoryId)
      }
    });

    if (!service) {
      return res.status(404).json({ 
        error: "Service not found",
        message: "Service not found in this category." 
      });
    }

    // Delete the service (price options will be deleted automatically due to cascade)
    await prisma.service.delete({
      where: { id: Number(serviceId) }
    });

    res.status(200).json({ 
      message: "Service deleted successfully",
      note: "All associated price options have also been removed."
    });
  } catch (error) {
    console.error("Error deleting service:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to delete service" 
    });
  }
};

export { create, readByCategoryId, update, remove };