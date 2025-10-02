const express = require('express');
const { Alert } = require('../models');
const { 
  authenticateToken, 
  requirePermission,
  addTenantFilter 
} = require('../middleware/tenantAuth');

const router = express.Router();

// Apply authentication and tenant filtering to all routes
router.use(authenticateToken);
router.use(addTenantFilter);

// GET /api/alerts - Get alerts for tenant
router.get('/', requirePermission('alerts:read'), async (req, res) => {
  try {
    const { 
      type, 
      severity, 
      status,
      isRead,
      page = 1, 
      limit = 20
    } = req.query;

    // Build query with tenant filter
    const query = req.buildQuery();

    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (isRead !== undefined) query.isRead = isRead === 'true';

    const alerts = await Alert.findByTenant(req.tenantId, query)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Alert.countDocuments(req.buildQuery(query));

    // Get alert statistics
    const stats = await Alert.getAlertStats(req.tenantId);

    res.json({
      success: true,
      data: {
        alerts,
        stats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get alerts'
    });
  }
});

// POST /api/alerts - Create new alert
router.post('/', requirePermission('alerts:write'), async (req, res) => {
  try {
    const alertData = {
      ...req.body,
      tenantId: req.tenantId,
      userId: req.user._id
    };

    const alert = new Alert(alertData);
    await alert.save();

    res.status(201).json({
      success: true,
      message: 'Alert created successfully',
      data: { alert }
    });

  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create alert',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// PUT /api/alerts/:id/read - Mark alert as read
router.put('/:id/read', requirePermission('alerts:write'), async (req, res) => {
  try {
    const { id } = req.params;

    const alert = await Alert.findOne(req.buildQuery({ _id: id }));

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    await alert.markAsRead(req.user._id);

    res.json({
      success: true,
      message: 'Alert marked as read',
      data: { alert }
    });

  } catch (error) {
    console.error('Mark alert as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark alert as read'
    });
  }
});

// PUT /api/alerts/:id/acknowledge - Acknowledge alert
router.put('/:id/acknowledge', requirePermission('alerts:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    const alert = await Alert.findOne(req.buildQuery({ _id: id }));

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    await alert.acknowledge(req.user._id, note);

    res.json({
      success: true,
      message: 'Alert acknowledged',
      data: { alert }
    });

  } catch (error) {
    console.error('Acknowledge alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to acknowledge alert'
    });
  }
});

// PUT /api/alerts/:id/resolve - Resolve alert
router.put('/:id/resolve', requirePermission('alerts:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { resolution } = req.body;

    const alert = await Alert.findOne(req.buildQuery({ _id: id }));

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    await alert.resolve(req.user._id, resolution);

    res.json({
      success: true,
      message: 'Alert resolved',
      data: { alert }
    });

  } catch (error) {
    console.error('Resolve alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve alert'
    });
  }
});

// DELETE /api/alerts/:id - Delete alert
router.delete('/:id', requirePermission('alerts:delete'), async (req, res) => {
  try {
    const { id } = req.params;

    const alert = await Alert.findOne(req.buildQuery({ _id: id }));

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Soft delete by marking as inactive
    alert.isActive = false;
    await alert.save();

    res.json({
      success: true,
      message: 'Alert deleted successfully'
    });

  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete alert'
    });
  }
});

module.exports = router;