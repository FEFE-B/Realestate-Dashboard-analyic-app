const express = require('express');
const { Tenant, User } = require('../models');
const { 
  authenticateToken, 
  requireRole, 
  requirePermission,
  logTenantActivity 
} = require('../middleware/tenantAuth');

const router = express.Router();

// Apply tenant activity logging to all routes
router.use(logTenantActivity);

// POST /api/tenants - Create new tenant (for system admin or during registration)
router.post('/', async (req, res) => {
  try {
    const {
      name,
      organization,
      domain,
      subdomain,
      contactEmail,
      contactPhone,
      address,
      plan = 'free',
      metadata
    } = req.body;

    // Validation
    if (!name || !organization || !contactEmail) {
      return res.status(400).json({
        success: false,
        message: 'Name, organization, and contact email are required'
      });
    }

    // Check if organization already exists
    const existingTenant = await Tenant.findOne({
      $or: [
        { organization: new RegExp(`^${organization}$`, 'i') },
        { 'contact.email': contactEmail.toLowerCase() }
      ]
    });

    if (existingTenant) {
      return res.status(400).json({
        success: false,
        message: 'Tenant with this organization or email already exists'
      });
    }

    // Check domain/subdomain availability
    if (domain) {
      const domainExists = await Tenant.findOne({ domain: domain.toLowerCase() });
      if (domainExists) {
        return res.status(400).json({
          success: false,
          message: 'Domain already in use'
        });
      }
    }

    if (subdomain) {
      const subdomainExists = await Tenant.findOne({ subdomain: subdomain.toLowerCase() });
      if (subdomainExists) {
        return res.status(400).json({
          success: false,
          message: 'Subdomain already in use'
        });
      }
    }

    // Create tenant
    const tenant = new Tenant({
      name,
      organization,
      domain: domain?.toLowerCase(),
      subdomain: subdomain?.toLowerCase(),
      contact: {
        email: contactEmail.toLowerCase(),
        phone: contactPhone,
        address
      },
      subscription: {
        plan,
        status: 'active',
        startDate: new Date()
      },
      metadata
    });

    await tenant.save();

    res.status(201).json({
      success: true,
      message: 'Tenant created successfully',
      data: {
        tenant: tenant.toPublic()
      }
    });

  } catch (error) {
    console.error('Create tenant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create tenant',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/tenants/current - Get current tenant info
router.get('/current', authenticateToken, async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.tenantId);
    
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    // Get tenant statistics
    const userCount = await User.countByTenant(req.tenantId);
    
    const tenantData = tenant.toObject();
    tenantData.stats = {
      userCount,
      isNearUserLimit: userCount >= tenant.settings.limits.maxUsers * 0.8
    };

    res.json({
      success: true,
      data: {
        tenant: tenantData
      }
    });

  } catch (error) {
    console.error('Get current tenant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tenant information'
    });
  }
});

// PUT /api/tenants/current - Update current tenant
router.put('/current', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const {
      name,
      organization,
      domain,
      subdomain,
      contactEmail,
      contactPhone,
      address,
      settings,
      metadata
    } = req.body;

    const tenant = await Tenant.findById(req.tenantId);
    
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    // Check domain/subdomain availability (if changing)
    if (domain && domain !== tenant.domain) {
      const domainExists = await Tenant.findOne({ 
        domain: domain.toLowerCase(),
        _id: { $ne: req.tenantId }
      });
      if (domainExists) {
        return res.status(400).json({
          success: false,
          message: 'Domain already in use'
        });
      }
    }

    if (subdomain && subdomain !== tenant.subdomain) {
      const subdomainExists = await Tenant.findOne({ 
        subdomain: subdomain.toLowerCase(),
        _id: { $ne: req.tenantId }
      });
      if (subdomainExists) {
        return res.status(400).json({
          success: false,
          message: 'Subdomain already in use'
        });
      }
    }

    // Update tenant fields
    if (name) tenant.name = name;
    if (organization) tenant.organization = organization;
    if (domain !== undefined) tenant.domain = domain?.toLowerCase();
    if (subdomain !== undefined) tenant.subdomain = subdomain?.toLowerCase();
    
    if (contactEmail) tenant.contact.email = contactEmail.toLowerCase();
    if (contactPhone !== undefined) tenant.contact.phone = contactPhone;
    if (address) tenant.contact.address = { ...tenant.contact.address, ...address };
    
    if (settings) {
      tenant.settings = { ...tenant.settings, ...settings };
    }
    
    if (metadata) {
      tenant.metadata = { ...tenant.metadata, ...metadata };
    }

    await tenant.save();

    res.json({
      success: true,
      message: 'Tenant updated successfully',
      data: {
        tenant: tenant.toPublic()
      }
    });

  } catch (error) {
    console.error('Update tenant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update tenant',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/tenants/users - Get tenant users
router.get('/users', authenticateToken, requirePermission('users:read'), async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, isActive } = req.query;
    
    const query = { tenantId: req.tenantId };
    
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users: users.map(user => user.toPublic()),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get tenant users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tenant users'
    });
  }
});

// POST /api/tenants/users - Create new user in tenant
router.post('/users', authenticateToken, requirePermission('users:write'), async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      role = 'analyst'
    } = req.body;

    // Validation
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, first name, and last name are required'
      });
    }

    // Check tenant user limits
    const userCount = await User.countByTenant(req.tenantId);
    if (userCount >= req.tenant.settings.limits.maxUsers) {
      return res.status(400).json({
        success: false,
        message: 'Tenant user limit reached'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create user
    const user = new User({
      tenantId: req.tenantId,
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
      role
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: user.toPublic()
      }
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// PUT /api/tenants/users/:userId - Update user in tenant
router.put('/users/:userId', authenticateToken, requirePermission('users:write'), async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      firstName,
      lastName,
      role,
      isActive,
      permissions,
      profile
    } = req.body;

    const user = await User.findOne({ _id: userId, tenantId: req.tenantId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update user fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (permissions) user.permissions = permissions;
    if (profile) user.profile = { ...user.profile, ...profile };

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      data: {
        user: user.toPublic()
      }
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
});

// DELETE /api/tenants/users/:userId - Deactivate user in tenant
router.delete('/users/:userId', authenticateToken, requirePermission('users:delete'), async (req, res) => {
  try {
    const { userId } = req.params;

    // Prevent self-deletion
    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const user = await User.findOne({ _id: userId, tenantId: req.tenantId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Deactivate instead of delete to maintain data integrity
    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate user'
    });
  }
});

// GET /api/tenants/stats - Get tenant statistics
router.get('/stats', authenticateToken, requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const userCount = await User.countByTenant(req.tenantId);
    const activeUserCount = await User.countDocuments({ 
      tenantId: req.tenantId, 
      isActive: true 
    });

    // Get user role distribution
    const roleStats = await User.aggregate([
      { $match: { tenantId: req.tenantId, isActive: true } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    const stats = {
      users: {
        total: userCount,
        active: activeUserCount,
        inactive: userCount - activeUserCount,
        byRole: roleStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      },
      limits: req.tenant.settings.limits,
      subscription: {
        plan: req.tenant.subscription.plan,
        status: req.tenant.subscription.status
      },
      usage: {
        userPercentage: (userCount / req.tenant.settings.limits.maxUsers) * 100
      }
    };

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Get tenant stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tenant statistics'
    });
  }
});

// POST /api/tenants/switch - Switch to different tenant (for multi-tenant users)
router.post('/switch', authenticateToken, async (req, res) => {
  try {
    const { tenantId } = req.body;

    if (!tenantId) {
      return res.status(400).json({
        success: false,
        message: 'Tenant ID is required'
      });
    }

    // Check if user has access to the requested tenant
    const user = await User.findOne({ _id: req.user._id, tenantId }).populate('tenantId');
    
    if (!user) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to requested tenant'
      });
    }

    if (!user.tenantId.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Requested tenant is inactive'
      });
    }

    // Generate new token for the new tenant
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { userId: user._id, tenantId },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Tenant switched successfully',
      data: {
        user: user.toPublic(),
        tenant: user.tenantId.toPublic(),
        token
      }
    });

  } catch (error) {
    console.error('Switch tenant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to switch tenant'
    });
  }
});

module.exports = router;