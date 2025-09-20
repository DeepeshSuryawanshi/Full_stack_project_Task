import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { PrismaClient } from "../generated/prisma";
import env from "../config/env";

// Extend Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const prisma = new PrismaClient();

// Token validation middleware
const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  // Skip authentication for login and register routes
  if (req.originalUrl === "/user/login" || req.originalUrl === "/user/register") {
    return next();
  }

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ 
      error: 'Access token required',
      message: 'No token provided' 
    });
  }

  try {
    const secretKey = env.TOKEN_JWT_SECRET;
    const decoded = jwt.verify(token, secretKey) as any;
    
    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid token',
        message: 'User not found' 
      });
    }

    req.user = decoded; // Attach decoded user info to request
    next();
  } catch (error) {
    console.error("Token verification error:", error);
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ 
        error: 'Token expired',
        message: 'Please login again' 
      });
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(403).json({ 
        error: 'Invalid token',
        message: 'Token verification failed' 
      });
    }
    return res.status(500).json({ 
      error: 'Authentication error',
      message: 'Internal server error during authentication' 
    });
  }
};

// Optional middleware for routes that don't require authentication
const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(); // Continue without user info
  }

  try {
    const secretKey = env.TOKEN_JWT_SECRET;
    const decoded = jwt.verify(token, secretKey) as any;
    req.user = decoded;
  } catch (error) {
    // Ignore token errors for optional auth
    console.log("Optional auth token error:", error);
  }
  
  next();
};

// Admin-only middleware
const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please login first' 
    });
  }

  // Check if user is admin (you can modify this logic based on your user schema)
  const user = await prisma.user.findUnique({
    where: { id: req.user.id }
  });

  if (!user) {
    return res.status(401).json({ 
      error: 'User not found',
      message: 'Invalid user' 
    });
  }

  // Add your admin check logic here
  // For example, if you have a role field:
  // if (user.role !== 'admin') {
  //   return res.status(403).json({ 
  //     error: 'Admin access required',
  //     message: 'Insufficient permissions' 
  //   });
  // }

  next();
};

// Middleware to check if user owns the resource or is admin
const requireOwnershipOrAdmin = (getUserIdFromParams: (req: Request) => number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please login first' 
      });
    }

    const resourceUserId = getUserIdFromParams(req);
    const currentUserId = req.user.id;

    // Allow if user owns the resource
    if (resourceUserId === currentUserId) {
      return next();
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: currentUserId }
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'User not found',
        message: 'Invalid user' 
      });
    }

    // Add your admin check logic here
    // if (user.role === 'admin') {
    //   return next();
    // }

    return res.status(403).json({ 
      error: 'Access denied',
      message: 'You can only access your own resources' 
    });
  };
};

export { 
  authenticateToken, 
  optionalAuth, 
  requireAdmin, 
  requireOwnershipOrAdmin 
};