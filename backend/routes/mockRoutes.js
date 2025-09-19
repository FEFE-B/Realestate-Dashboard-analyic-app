const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MockDatabase } = require('../utils/mockDatabase');

const router = express.Router();

// Initialize mock database
MockDatabase.initialize();

// Helper function to generate JWT token
const generateToken = (userId, tenantId) => {
  return jwt.sign(
    { userId, tenantId },
    process.env.JWT_SECRET || 'development_secret',
    { expiresIn: '24h' }
  );
};

// Authentication middleware for mock routes
const mockAuth = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'development_secret');
    const user = MockDatabase.findUser(decoded.userId);
    const tenant = MockDatabase.findTenant(decoded.tenantId);

    if (!user || !tenant) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    req.user = user;
    req.tenant = tenant;
    req.tenantId = tenant._id;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Mock Authentication Routes
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const user = MockDatabase.findUserByEmail(email.toLowerCase());
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // For demo purposes, accept 'password123' for all users
    if (password !== 'password123') {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const tenant = MockDatabase.findTenant(user.tenantId);
    
    if (!tenant) {
      return res.status(401).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    const token = generateToken(user._id, tenant._id);

    // Remove password from response
    const userResponse = { ...user };
    delete userResponse.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        tenant,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Get current user info
router.get('/auth/me', mockAuth, (req, res) => {
  const userResponse = { ...req.user };
  delete userResponse.password;
  
  res.json({
    success: true,
    data: {
      user: userResponse,
      tenant: req.tenant
    }
  });
});

// Get tenant properties
router.get('/properties', mockAuth, (req, res) => {
  try {
    const properties = MockDatabase.findPropertiesByTenant(req.tenantId);
    
    res.json({
      success: true,
      data: {
        properties,
        pagination: {
          page: 1,
          limit: 20,
          total: properties.length,
          pages: 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get properties'
    });
  }
});

// Get tenant insights
router.get('/insights', mockAuth, (req, res) => {
  try {
    const insights = MockDatabase.findInsightsByTenant(req.tenantId);
    
    // Mock stats
    const stats = [
      { _id: 'hot_investment', count: insights.filter(i => i.type === 'hot_investment').length },
      { _id: 'high_yield', count: insights.filter(i => i.type === 'high_yield').length }
    ];
    
    res.json({
      success: true,
      data: {
        insights,
        stats,
        pagination: {
          page: 1,
          limit: 20,
          total: insights.length,
          pages: 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get insights'
    });
  }
});

// Generate insights
router.get('/insights/generate', mockAuth, (req, res) => {
  try {
    const properties = MockDatabase.findPropertiesByTenant(req.tenantId);
    const generatedInsights = [];

    // Generate insights based on properties
    properties.forEach(property => {
      // Hot investment insight if ROI > 8% and price growth > 5%
      if (property.metrics.roi > 8 && property.metrics.priceGrowth > 5) {
        const insight = MockDatabase.createInsight({
          tenantId: req.tenantId,
          propertyId: property._id,
          type: 'hot_investment',
          category: 'investment',
          title: 'Hot Investment Opportunity',
          description: `This property shows exceptional potential with ROI of ${property.metrics.roi}% and price growth of ${property.metrics.priceGrowth}%. Market conditions are favorable for investment.`,
          confidenceScore: Math.min(95, 70 + (property.metrics.roi - 8) * 2 + (property.metrics.priceGrowth - 5) * 3),
          impact: 'high',
          metrics: {
            roi: property.metrics.roi,
            priceGrowth: property.metrics.priceGrowth,
            marketValue: property.financial.listPrice
          },
          status: 'active',
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          isActive: true
        });
        generatedInsights.push(insight);
      }

      // High yield insight if rental yield > 6%
      if (property.metrics.rentalYield > 6) {
        const insight = MockDatabase.createInsight({
          tenantId: req.tenantId,
          propertyId: property._id,
          type: 'high_yield',
          category: 'investment',
          title: 'High Rental Yield Property',
          description: `Excellent rental return potential with yield of ${property.metrics.rentalYield}%. This property offers strong passive income opportunities.`,
          confidenceScore: Math.min(90, 60 + (property.metrics.rentalYield - 6) * 4),
          impact: 'medium',
          metrics: {
            rentalYield: property.metrics.rentalYield,
            marketValue: property.financial.listPrice
          },
          status: 'active',
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          isActive: true
        });
        generatedInsights.push(insight);
      }
    });

    res.json({
      success: true,
      data: {
        insights: generatedInsights,
        generated: generatedInsights.length,
        propertiesAnalyzed: properties.length
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate insights'
    });
  }
});

// Get tenant alerts
router.get('/alerts', mockAuth, (req, res) => {
  try {
    const alerts = MockDatabase.findAlertsByTenant(req.tenantId);
    
    // Mock stats
    const stats = [
      { _id: 'high', count: alerts.filter(a => a.severity === 'high').length },
      { _id: 'medium', count: alerts.filter(a => a.severity === 'medium').length },
      { _id: 'low', count: alerts.filter(a => a.severity === 'low').length }
    ];
    
    res.json({
      success: true,
      data: {
        alerts,
        stats,
        pagination: {
          page: 1,
          limit: 20,
          total: alerts.length,
          pages: 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get alerts'
    });
  }
});

// Get current tenant info
router.get('/tenants/current', mockAuth, (req, res) => {
  try {
    const userCount = Array.from(require('../utils/mockDatabase').mockDB.users.values())
      .filter(u => u.tenantId === req.tenantId).length;
    
    const tenantData = { ...req.tenant };
    tenantData.stats = {
      userCount,
      isNearUserLimit: userCount >= req.tenant.settings.limits.maxUsers * 0.8
    };

    res.json({
      success: true,
      data: {
        tenant: tenantData
      }
    });
  } catch (error) {
    console.error('Tenant info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tenant information'
    });
  }
});

// Get database stats
router.get('/stats', (req, res) => {
  const stats = MockDatabase.getStats();
  res.json({
    success: true,
    data: { stats }
  });
});

module.exports = router;