const express = require('express');
const { Report } = require('../models');
const { 
  authenticateToken, 
  requirePermission,
  addTenantFilter 
} = require('../middleware/tenantAuth');

const router = express.Router();

// Apply authentication and tenant filtering to all routes
router.use(authenticateToken);
router.use(addTenantFilter);

// GET /api/reports - Get reports for tenant
router.get('/', requirePermission('reports:read'), async (req, res) => {
  try {
    const { 
      type, 
      status,
      page = 1, 
      limit = 20
    } = req.query;

    // Build query with tenant filter
    const query = req.buildQuery();

    if (type) query.type = type;
    if (status) query.status = status;

    const reports = await Report.findByTenant(req.tenantId, query)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(req.buildQuery(query));

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get reports'
    });
  }
});

// POST /api/reports - Create new report
router.post('/', requirePermission('reports:write'), async (req, res) => {
  try {
    const reportData = {
      ...req.body,
      tenantId: req.tenantId,
      userId: req.user._id
    };

    const report = new Report(reportData);
    await report.save();

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: { report }
    });

  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create report',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/reports/:id - Get specific report
router.get('/:id', requirePermission('reports:read'), async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findOne(req.buildQuery({ _id: id }))
      .populate('userId', 'firstName lastName');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      data: { report }
    });

  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get report'
    });
  }
});

// DELETE /api/reports/:id - Delete report
router.delete('/:id', requirePermission('reports:delete'), async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findOne(req.buildQuery({ _id: id }));

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Soft delete by marking as inactive
    report.isActive = false;
    await report.save();

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });

  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete report'
    });
  }
});

module.exports = router;