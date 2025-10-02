const express = require('express');
const { Property } = require('../models');
const { 
  authenticateToken, 
  requirePermission,
  addTenantFilter 
} = require('../middleware/tenantAuth');

const router = express.Router();

// Apply authentication and tenant filtering to all routes
router.use(authenticateToken);
router.use(addTenantFilter);

// GET /api/properties - Get properties for tenant
router.get('/', requirePermission('properties:read'), async (req, res) => {
  try {
    const { 
      type, 
      status, 
      city, 
      state,
      minPrice,
      maxPrice,
      search,
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query with tenant filter
    const query = req.buildQuery();

    if (type) query.type = type;
    if (status) query.status = status;
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (state) query['address.state'] = new RegExp(state, 'i');
    
    if (minPrice || maxPrice) {
      query['financial.listPrice'] = {};
      if (minPrice) query['financial.listPrice'].$gte = parseFloat(minPrice);
      if (maxPrice) query['financial.listPrice'].$lte = parseFloat(maxPrice);
    }

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'address.street': new RegExp(search, 'i') },
        { 'address.city': new RegExp(search, 'i') }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const properties = await Property.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Property.countDocuments(query);

    res.json({
      success: true,
      data: {
        properties,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get properties'
    });
  }
});

// POST /api/properties - Create new property
router.post('/', requirePermission('properties:write'), async (req, res) => {
  try {
    const propertyData = {
      ...req.body,
      tenantId: req.tenantId
    };

    const property = new Property(propertyData);
    await property.save();

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: { property }
    });

  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create property',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/properties/:id - Get specific property
router.get('/:id', requirePermission('properties:read'), async (req, res) => {
  try {
    const { id } = req.params;

    const property = await Property.findOne(req.buildQuery({ _id: id }));

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Increment view count
    await property.incrementView();

    res.json({
      success: true,
      data: { property }
    });

  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get property'
    });
  }
});

// PUT /api/properties/:id - Update property
router.put('/:id', requirePermission('properties:write'), async (req, res) => {
  try {
    const { id } = req.params;

    const property = await Property.findOneAndUpdate(
      req.buildQuery({ _id: id }),
      req.body,
      { new: true, runValidators: true }
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: { property }
    });

  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update property',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// DELETE /api/properties/:id - Delete property
router.delete('/:id', requirePermission('properties:delete'), async (req, res) => {
  try {
    const { id } = req.params;

    const property = await Property.findOne(req.buildQuery({ _id: id }));

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Soft delete by marking as inactive
    property.isActive = false;
    await property.save();

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });

  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete property'
    });
  }
});

// GET /api/properties/stats/summary - Get property statistics
router.get('/stats/summary', requirePermission('properties:read'), async (req, res) => {
  try {
    const stats = await Property.getMarketStats(req.tenantId);
    
    res.json({
      success: true,
      data: { stats: stats[0] || {} }
    });

  } catch (error) {
    console.error('Get property stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get property statistics'
    });
  }
});

module.exports = router;