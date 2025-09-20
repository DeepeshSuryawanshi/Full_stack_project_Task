import { Request, Response } from "express";
import { PrismaClient } from "../generated/prisma";

import dotenv from "dotenv";
dotenv.config();

// Prisma client
const prisma = new PrismaClient();

// Create a new price option for a service
const create = async (req: Request, res: Response) => {
  const { categoryId, serviceId } = req.params;
  const { duration, type, price } = req.body;

  // Validate the request body
  if (!duration || !type || !price) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Duration, type, and price are required." 
    });
  }

  if (typeof duration !== 'number' || typeof price !== 'number') {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Duration and price must be numbers." 
    });
  }

  if (duration <= 0 || price <= 0) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Duration and price must be positive numbers." 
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

    // Check if a price option with the same duration and type already exists for this service
    const existingPrice = await prisma.service_price.findFirst({
      where: {
        service_id: Number(serviceId),
        duration: Number(duration),
        type: type
      }
    });

    if (existingPrice) {
      return res.status(409).json({ 
        error: "Price option already exists",
        message: `A price option with duration ${duration} ${type} already exists for this service.` 
      });
    }

    // Create the price option
    const newPrice = await prisma.service_price.create({
      data: {
        service_id: Number(serviceId),
        duration: Number(duration),
        type: type,
        price: Number(price)
      },
      include: {
        service: {
          include: {
            category: true
          }
        }
      }
    });

    res.status(201).json({ 
      message: "Price option created successfully", 
      price: newPrice 
    });
  } catch (error) {
    console.error("Error creating price option:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to create price option" 
    });
  }
};

// Get all price options for a specific service
const readByServiceId = async (req: Request, res: Response) => {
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

    // Get all price options for the service
    const prices = await prisma.service_price.findMany({
      where: {
        service_id: Number(serviceId)
      },
      include: {
        service: {
          include: {
            category: true
          }
        }
      },
      orderBy: [
        { duration: 'asc' },
        { price: 'asc' }
      ]
    });

    res.status(200).json({ 
      message: "Price options retrieved successfully", 
      data: prices 
    });
  } catch (error) {
    console.error("Error fetching price options:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to fetch price options" 
    });
  }
};

// Get a specific price option
const readById = async (req: Request, res: Response) => {
  const { categoryId, serviceId, priceId } = req.params;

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

    // Get the specific price option
    const price = await prisma.service_price.findFirst({
      where: {
        id: Number(priceId),
        service_id: Number(serviceId)
      },
      include: {
        service: {
          include: {
            category: true
          }
        }
      }
    });

    if (!price) {
      return res.status(404).json({ 
        error: "Price option not found",
        message: "Price option not found for this service." 
      });
    }

    res.status(200).json({ 
      message: "Price option retrieved successfully", 
      data: price 
    });
  } catch (error) {
    console.error("Error fetching price option:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to fetch price option" 
    });
  }
};

// Update a specific price option
const update = async (req: Request, res: Response) => {
  const { categoryId, serviceId, priceId } = req.params;
  const { duration, type, price } = req.body;

  // Validate the request body
  if (!duration || !type || !price) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Duration, type, and price are required." 
    });
  }

  if (typeof duration !== 'number' || typeof price !== 'number') {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Duration and price must be numbers." 
    });
  }

  if (duration <= 0 || price <= 0) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Duration and price must be positive numbers." 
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

    // Check if price option exists and belongs to the service
    const existingPrice = await prisma.service_price.findFirst({
      where: {
        id: Number(priceId),
        service_id: Number(serviceId)
      }
    });

    if (!existingPrice) {
      return res.status(404).json({ 
        error: "Price option not found",
        message: "Price option not found for this service." 
      });
    }

    // Check if another price option with the same duration and type already exists (excluding current one)
    const duplicatePrice = await prisma.service_price.findFirst({
      where: {
        service_id: Number(serviceId),
        duration: Number(duration),
        type: type,
        id: { not: Number(priceId) }
      }
    });

    if (duplicatePrice) {
      return res.status(409).json({ 
        error: "Price option already exists",
        message: `A price option with duration ${duration} ${type} already exists for this service.` 
      });
    }

    // Update the price option
    const updatedPrice = await prisma.service_price.update({
      where: { id: Number(priceId) },
      data: {
        duration: Number(duration),
        type: type,
        price: Number(price)
      },
      include: {
        service: {
          include: {
            category: true
          }
        }
      }
    });

    res.status(200).json({ 
      message: "Price option updated successfully", 
      price: updatedPrice 
    });
  } catch (error) {
    console.error("Error updating price option:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to update price option" 
    });
  }
};

// Delete a specific price option
const remove = async (req: Request, res: Response) => {
  const { categoryId, serviceId, priceId } = req.params;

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

    // Check if price option exists and belongs to the service
    const price = await prisma.service_price.findFirst({
      where: {
        id: Number(priceId),
        service_id: Number(serviceId)
      }
    });

    if (!price) {
      return res.status(404).json({ 
        error: "Price option not found",
        message: "Price option not found for this service." 
      });
    }

    // Check if this is the last price option for the service
    const priceCount = await prisma.service_price.count({
      where: {
        service_id: Number(serviceId)
      }
    });

    if (priceCount <= 1) {
      return res.status(400).json({ 
        error: "Cannot delete last price option",
        message: "Cannot delete the last price option. A service must have at least one price option." 
      });
    }

    // Delete the price option
    await prisma.service_price.delete({
      where: { id: Number(priceId) }
    });

    res.status(200).json({ 
      message: "Price option deleted successfully" 
    });
  } catch (error) {
    console.error("Error deleting price option:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to delete price option" 
    });
  }
};

// Bulk update price options for a service
const bulkUpdate = async (req: Request, res: Response) => {
  const { categoryId, serviceId } = req.params;
  const { prices } = req.body;

  // Validate the request body
  if (!prices || !Array.isArray(prices) || prices.length === 0) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Prices array is required and must contain at least one price option." 
    });
  }

  // Validate each price option
  for (const priceOption of prices) {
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

    // Use transaction to replace all price options
    const updatedPrices = await prisma.$transaction(async (prisma) => {
      // Delete existing price options
      await prisma.service_price.deleteMany({
        where: {
          service_id: Number(serviceId)
        }
      });

      // Create new price options
      const createPromises = prices.map((priceOption: any) => 
        prisma.service_price.create({
          data: {
            service_id: Number(serviceId),
            duration: Number(priceOption.duration),
            type: priceOption.type,
            price: Number(priceOption.price)
          },
          include: {
            service: {
              include: {
                category: true
              }
            }
          }
        })
      );

      return await Promise.all(createPromises);
    });

    res.status(200).json({ 
      message: "Price options updated successfully", 
      prices: updatedPrices 
    });
  } catch (error) {
    console.error("Error bulk updating price options:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to update price options" 
    });
  }
};

export { create, readByServiceId, readById, update, remove, bulkUpdate };