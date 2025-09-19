const jwt = require('jsonwebtoken');
const { User, Tenant } = require('../models');

// Middleware to authenticate user and extract tenant information
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user with tenant information
    const user = await User.findById(decoded.userId)
      .populate('tenantId')
      .select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token - user not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account is inactive'
      });
    }

    if (!user.tenantId || !user.tenantId.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tenant account is inactive'
      });
    }

    // Add user and tenant to request
    req.user = user;
    req.tenant = user.tenantId;
    req.tenantId = user.tenantId._id;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

// Middleware to ensure tenant isolation
const enforceTenantIsolation = (req, res, next) => {
  if (!req.tenantId) {
    return res.status(401).json({
      success: false,
      message: 'Tenant context required'
    });
  }

  // Add tenantId to all database queries
  const originalQuery = req.query;
  req.query = { ...originalQuery, tenantId: req.tenantId };

  next();
};

// Middleware to check user permissions
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!req.user.hasPermission(permission)) {
      return res.status(403).json({
        success: false,
        message: `Permission denied: ${permission} required`
      });
    }

    next();
  };
};

// Middleware to check role-based access
const requireRole = (roles) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied: Required role(s): ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
};

// Middleware to validate tenant header (optional for some routes)
const validateTenantHeader = async (req, res, next) => {
  try {
    const tenantHeader = req.headers['x-tenant-id'];
    
    if (tenantHeader) {
      // Verify the tenant exists and is active
      const tenant = await Tenant.findById(tenantHeader);
      
      if (!tenant || !tenant.isActive) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or inactive tenant'
        });
      }
      
      req.requestedTenantId = tenantHeader;
    }
    
    next();
  } catch (error) {
    console.error('Tenant header validation error:', error);
    return res.status(400).json({
      success: false,
      message: 'Invalid tenant header'
    });
  }
};

// Middleware to check if user belongs to requested tenant
const validateTenantAccess = (req, res, next) => {
  if (req.requestedTenantId && req.tenantId.toString() !== req.requestedTenantId) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Cannot access other tenant data'
    });
  }
  
  next();
};

// Middleware to add tenant context to database queries
const addTenantFilter = (req, res, next) => {
  // Store original query methods
  req.originalQuery = req.query;
  
  // Add tenant filter to query parameters
  req.dbQuery = { tenantId: req.tenantId };
  
  // Helper function to merge tenant filter with custom filters
  req.buildQuery = (customFilters = {}) => {
    return { ...req.dbQuery, ...customFilters };
  };
  
  next();
};

// Rate limiting per tenant
const createTenantRateLimit = (options = {}) => {
  const rateLimit = require('express-rate-limit');
  
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each tenant to 100 requests per windowMs
    message: 'Too many requests from this tenant, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
      return req.tenantId ? req.tenantId.toString() : req.ip;
    },
    ...options
  };
  
  return rateLimit(defaultOptions);
};

// Middleware to log tenant activities
const logTenantActivity = (req, res, next) => {
  const startTime = Date.now();
  
  // Log the request
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - Tenant: ${req.tenant?.name || 'Unknown'} - User: ${req.user?.email || 'Unknown'}`);
  
  // Override res.end to log response time
  const originalEnd = res.end;
  res.end = function(...args) {
    const responseTime = Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] Response: ${res.statusCode} - ${responseTime}ms`);
    originalEnd.apply(this, args);
  };
  
  next();
};

module.exports = {
  authenticateToken,
  enforceTenantIsolation,
  requirePermission,
  requireRole,
  validateTenantHeader,
  validateTenantAccess,
  addTenantFilter,
  createTenantRateLimit,
  logTenantActivity
};