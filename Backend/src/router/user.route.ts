import express from "express";
import { PrismaClient } from "../generated/prisma";
import { authenticateToken, requireOwnershipOrAdmin } from "../middleware/autherizeToken";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import env from "../config/env";

const router = express.Router();
const prisma = new PrismaClient();

// Public routes (no authentication required)
// Register a new user
router.post("/register", async (req, res) => {
  const { email, username, password } = req.body;

  // Validate the request body
  if (!email || !username || !password) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Email, username, and password are required." 
    });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Please provide a valid email address." 
    });
  }

  // Password strength validation
  if (password.length < 6) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Password must be at least 6 characters long." 
    });
  }

  try {
    // Check if the email or username already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return res.status(409).json({ 
        error: "User already exists",
        message: "Email or username already in use." 
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the user
    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        username: true,
      }
    });

    res.status(201).json({ 
      message: "User created successfully", 
      user: newUser 
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to create user" 
    });
  }
});

// Login user
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      error: "Validation error",
      message: "Email and password are required" 
    });
  }

  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ 
        error: "Authentication failed",
        message: "Invalid email or password" 
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: "Authentication failed",
        message: "Invalid email or password" 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id,
        email: user.email,
        username: user.username
      },
      env.TOKEN_JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      status: true,
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        username: user.username
      },
      token
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Login failed" 
    });
  }
});

// Protected routes (require authentication)
// Get all users (admin only - you can modify this based on your needs)
router.get("/", authenticateToken, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
      }
    });
    res.status(200).json({
      message: "Users retrieved successfully",
      data: users
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to fetch users" 
    });
  }
});

// Get current user profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        username: true,
      }
    });

    if (!user) {
      return res.status(404).json({ 
        error: "User not found",
        message: "User profile not found" 
      });
    }

    res.status(200).json({
      message: "Profile retrieved successfully",
      user
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to fetch profile" 
    });
  }
});

// Update user profile
router.put("/profile", authenticateToken, async (req, res) => {
  const { email, username, currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  try {
    // Get current user data
    const currentUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!currentUser) {
      return res.status(404).json({ 
        error: "User not found",
        message: "User not found" 
      });
    }

    // Prepare update data
    const updateData: any = {};
    
    if (email && email !== currentUser.email) {
      // Check if new email already exists
      const existingUser = await prisma.user.findFirst({
        where: { 
          email,
          id: { not: userId }
        }
      });

      if (existingUser) {
        return res.status(409).json({ 
          error: "Email already exists",
          message: "Email is already in use" 
        });
      }
      updateData.email = email;
    }

    if (username && username !== currentUser.username) {
      // Check if new username already exists
      const existingUser = await prisma.user.findFirst({
        where: { 
          username,
          id: { not: userId }
        }
      });

      if (existingUser) {
        return res.status(409).json({ 
          error: "Username already exists",
          message: "Username is already in use" 
        });
      }
      updateData.username = username;
    }

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ 
          error: "Current password required",
          message: "Current password is required to change password" 
        });
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, currentUser.password);
      if (!isCurrentPasswordValid) {
        return res.status(401).json({ 
          error: "Invalid current password",
          message: "Current password is incorrect" 
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ 
          error: "Password too short",
          message: "New password must be at least 6 characters long" 
        });
      }

      updateData.password = await bcrypt.hash(newPassword, 12);
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
      }
    });

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to update profile" 
    });
  }
});

// Delete user account
router.delete("/profile", authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ 
      error: "Password required",
      message: "Password confirmation is required to delete account" 
    });
  }

  try {
    // Get user and verify password
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ 
        error: "User not found",
        message: "User not found" 
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: "Invalid password",
        message: "Password is incorrect" 
      });
    }

    // Delete user
    await prisma.user.delete({ 
      where: { id: userId } 
    });

    res.status(200).json({ 
      message: "Account deleted successfully" 
    });
  } catch (error) {
    console.error("Error deleting account:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to delete account" 
    });
  }
});

export default router;
