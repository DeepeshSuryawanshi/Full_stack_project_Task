import { Request, Response } from "express";
import { PrismaClient } from "../generated/prisma";

import dotenv from "dotenv";
dotenv.config();

// Prisma client
const prisma = new PrismaClient();

// Create a new category
const create = async (req: Request, res: Response) => {
  const  name  = req.body.name;

  // Validate the request body
  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }

  try {
    // Check if the category name already exists
    const existingCategory = await prisma.category.findFirst({
      where: {
        name,
      },
    });

    if (existingCategory) {
      return res.status(409).json({ error: "Category already exists." });
    }

    // Create the category
    const newCategory = await prisma.category.create({
      data: {
        name,
      },
    });

    res.status(201).json({ 
      message: "Category created successfully", 
      category: newCategory 
    });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get all categories
const readAll = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        services: {
          include: {
            price: true
          }
        }
      }
    });
    res.status(200).json({ 
      message: "Categories retrieved successfully", 
      data: categories 
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
};

// Update a category
const update = async (req: Request, res: Response) => {
  const { categoryId } = req.params;
  const { name } = req.body;

  // Validate the request body
  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }

  try {
    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: Number(categoryId) }
    });

    if (!existingCategory) {
      return res.status(404).json({ error: "Category not found." });
    }

    // Check if another category with the same name exists
    const duplicateCategory = await prisma.category.findFirst({
      where: {
        name,
        id: { not: Number(categoryId) }
      },
    });

    if (duplicateCategory) {
      return res.status(409).json({ error: "Category name already exists." });
    }

    // Update the category
    const updatedCategory = await prisma.category.update({
      where: { id: Number(categoryId) },
      data: { name },
      include: {
        services: {
          include: {
            price: true
          }
        }
      }
    });

    res.status(200).json({ 
      message: "Category updated successfully", 
      category: updatedCategory 
    });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ error: "Failed to update category" });
  }
};

// Delete a category (only if it has no services)
const remove = async (req: Request, res: Response) => {
  const { categoryId } = req.params;

  try {
    // Check if category exists and get services count
    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) },
      include: {
        services: true
      }
    });

    if (!category) {
      return res.status(404).json({ error: "Category not found." });
    }

    // Check if category has services
    if (category.services.length > 0) {
      return res.status(400).json({ 
        error: "Cannot delete category with existing services. Remove all services first." 
      });
    }

    // Delete the category
    await prisma.category.delete({
      where: { id: Number(categoryId) }
    });

    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ error: "Failed to delete category" });
  }
};

export { create, readAll, update, remove };