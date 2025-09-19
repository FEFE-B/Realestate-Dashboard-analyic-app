const express = require('express');
const { Insight, Property } = require('../models');
const { 
  authenticateToken, 
  requirePermission,
  addTenantFilter 
} = require('../middleware/tenantAuth');

const router = express.Router();

// Apply authentication and tenant filtering to all routes
router.use(authenticateToken);
router.use(addTenantFilter);

// GET /api/insights - Get insights for tenant
router.get('/', requirePermission('insights:read'), async (req, res) => {
  try {
    const { 
      type, 
      category, 
      status = 'active',
      page = 1, 
      limit = 20,
      sortBy = 'priority',
      sortOrder = 'desc'
    } = req.query;

    // Build query with tenant filter
    const query = req.buildQuery({
      status,
      validUntil: { $gte: new Date() }
    });

    if (type) query.type = type;
    if (category) query.category = category;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    // Add secondary sort by creation date
    if (sortBy !== 'createdAt') {
      sort.createdAt = -1;
    }

    const insights = await Insight.find(query)
      .populate('propertyId', 'title address financial.listPrice')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Insight.countDocuments(query);

    // Get insight statistics
    const stats = await Insight.getInsightStats(req.tenantId);

    res.json({
      success: true,
      data: {
        insights,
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
    console.error('Get insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get insights'
    });
  }
});

// GET /api/insights/generate - Generate new insights for tenant
router.get('/generate', requirePermission('insights:write'), async (req, res) => {
  try {
    // Fetch all active properties for the tenant
    const properties = await Property.findByTenant(req.tenantId);

    if (properties.length === 0) {
      return res.json({
        success: true,
        data: {
          insights: [],
          message: 'No properties found for insight generation'
        }
      });
    }

    // Calculate market averages for comparison
    const marketStats = await Property.getMarketStats(req.tenantId);
    const marketAverage = marketStats[0] || {
      avgPrice: 0,
      avgRent: 0,
      avgROI: 0,
      avgDaysOnMarket: 0
    };

    const generatedInsights = [];

    // Generate insights for each property
    for (const property of properties) {
      try {
        // Generate hot investment insights
        const hotInvestmentInsight = await Insight.generateHotInvestmentInsight(
          req.tenantId, 
          property, 
          marketAverage
        );
        if (hotInvestmentInsight) {
          generatedInsights.push(hotInvestmentInsight);
        }

        // Generate high yield insights
        const highYieldInsight = await Insight.generateHighYieldInsight(
          req.tenantId, 
          property, 
          marketAverage
        );
        if (highYieldInsight) {
          generatedInsights.push(highYieldInsight);
        }

        // Generate emerging market insights (mock heuristic)
        if (property.metrics.daysOnMarket > 0 && property.metrics.daysOnMarket < 30 && 
            property.address.city && Math.random() > 0.7) {
          const emergingInsight = await Insight.create({
            tenantId: req.tenantId,
            propertyId: property._id,
            type: 'emerging_market',
            category: 'market',
            title: 'Emerging Market Area',
            description: `${property.address.city} is showing signs of growth momentum with new listings moving quickly. This area may represent an emerging market opportunity.`,
            confidenceScore: Math.floor(Math.random() * 20) + 65, // 65-85%
            impact: 'medium',
            metrics: {
              marketValue: property.financial.listPrice,
              comparison: {
                marketAverage: marketAverage.avgPrice,
                percentageDifference: ((property.financial.listPrice - marketAverage.avgPrice) / marketAverage.avgPrice * 100)
              }
            },
            analysis: {
              marketConditions: 'Emerging',
              opportunities: [
                'Growing market interest',
                'Quick property turnover',
                'Potential for appreciation'
              ],
              recommendations: [
                'Monitor market trends closely',
                'Consider early investment opportunities',
                'Research local development plans'
              ],
              timeframe: '6-12 months'
            },
            location: {
              suburb: property.address.city,
              city: property.address.city,
              state: property.address.state
            },
            actions: [
              {
                type: 'view_property',
                label: 'View Property',
                url: `/properties/${property._id}`
              }
            ]
          });
          generatedInsights.push(emergingInsight);
        }

        // Generate undervalued property insights
        if (property.financial.listPrice < marketAverage.avgPrice * 0.85) {
          const undervaluedInsight = await Insight.create({
            tenantId: req.tenantId,
            propertyId: property._id,
            type: 'undervalued',
            category: 'opportunity',
            title: 'Potentially Undervalued Property',
            description: `This property is priced ${Math.abs(((property.financial.listPrice - marketAverage.avgPrice) / marketAverage.avgPrice * 100)).toFixed(1)}% below market average, indicating potential undervaluation.`,
            confidenceScore: Math.floor(Math.random() * 15) + 70, // 70-85%
            impact: 'high',
            metrics: {
              marketValue: property.financial.listPrice,
              comparison: {
                marketAverage: marketAverage.avgPrice,
                percentageDifference: ((property.financial.listPrice - marketAverage.avgPrice) / marketAverage.avgPrice * 100)
              }
            },
            analysis: {
              opportunities: [
                'Below market pricing',
                'Potential for quick appreciation',
                'Good investment opportunity'
              ],
              recommendations: [
                'Investigate reason for low pricing',
                'Conduct thorough property inspection',
                'Consider making an offer'
              ],
              timeframe: '1-3 months'
            }
          });
          generatedInsights.push(undervaluedInsight);
        }

      } catch (error) {
        console.error(`Error generating insights for property ${property._id}:`, error);
      }
    }

    // Add some mock market trend insights
    const mockMarketInsights = [
      {
        type: 'market_trend',
        category: 'trend',
        title: 'Rising Interest in Suburban Properties',
        description: 'Market data shows increased interest in suburban properties, with 15% growth in inquiries over the past month.',
        confidenceScore: 78,
        impact: 'medium',
        analysis: {
          marketConditions: 'Favorable',
          opportunities: ['Suburban property investment', 'Rental market expansion'],
          recommendations: ['Consider suburban property acquisitions', 'Monitor rental demand trends'],
          timeframe: '3-6 months'
        }
      },
      {
        type: 'performance_alert',
        category: 'performance',
        title: 'Portfolio Performance Above Average',
        description: 'Your property portfolio is performing 12% above market average in terms of ROI and rental yield.',
        confidenceScore: 92,
        impact: 'high',
        analysis: {
          opportunities: ['Continue current strategy', 'Expand similar investments'],
          recommendations: ['Maintain current properties', 'Seek similar investment opportunities'],
          timeframe: 'Ongoing'
        }
      }
    ];

    // Create mock insights
    for (const mockInsight of mockMarketInsights) {
      if (Math.random() > 0.5) { // 50% chance to include each mock insight
        const insight = await Insight.create({
          tenantId: req.tenantId,
          ...mockInsight
        });
        generatedInsights.push(insight);
      }
    }

    res.json({
      success: true,
      data: {
        insights: generatedInsights,
        generated: generatedInsights.length,
        propertiesAnalyzed: properties.length
      }
    });

  } catch (error) {
    console.error('Generate insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate insights'
    });
  }
});

// GET /api/insights/:id - Get specific insight
router.get('/:id', requirePermission('insights:read'), async (req, res) => {
  try {
    const { id } = req.params;

    const insight = await Insight.findOne(req.buildQuery({ _id: id }))
      .populate('propertyId');

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found'
      });
    }

    // Mark as viewed
    await insight.markAsViewed(req.user._id);

    res.json({
      success: true,
      data: { insight }
    });

  } catch (error) {
    console.error('Get insight error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get insight'
    });
  }
});

// PUT /api/insights/:id/status - Update insight status
router.put('/:id/status', requirePermission('insights:write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, action, metadata } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const insight = await Insight.findOne(req.buildQuery({ _id: id }));

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found'
      });
    }

    if (status === 'dismissed') {
      await insight.dismiss(req.user._id);
    } else if (status === 'acted_upon' && action) {
      await insight.markAsActedUpon(req.user._id, action, metadata);
    } else {
      insight.status = status;
      await insight.save();
    }

    res.json({
      success: true,
      message: 'Insight status updated successfully',
      data: { insight }
    });

  } catch (error) {
    console.error('Update insight status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update insight status'
    });
  }
});

// DELETE /api/insights/:id - Delete insight
router.delete('/:id', requirePermission('insights:write'), async (req, res) => {
  try {
    const { id } = req.params;

    const insight = await Insight.findOne(req.buildQuery({ _id: id }));

    if (!insight) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found'
      });
    }

    // Soft delete by marking as inactive
    insight.isActive = false;
    await insight.save();

    res.json({
      success: true,
      message: 'Insight deleted successfully'
    });

  } catch (error) {
    console.error('Delete insight error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete insight'
    });
  }
});

// GET /api/insights/types/:type - Get insights by type
router.get('/types/:type', requirePermission('insights:read'), async (req, res) => {
  try {
    const { type } = req.params;
    const { limit = 10 } = req.query;

    const insights = await Insight.findByType(req.tenantId, type)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { insights }
    });

  } catch (error) {
    console.error('Get insights by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get insights by type'
    });
  }
});

// POST /api/insights/bulk-action - Perform bulk actions on insights
router.post('/bulk-action', requirePermission('insights:write'), async (req, res) => {
  try {
    const { insightIds, action, status } = req.body;

    if (!insightIds || !Array.isArray(insightIds) || !action) {
      return res.status(400).json({
        success: false,
        message: 'Insight IDs array and action are required'
      });
    }

    const query = req.buildQuery({ _id: { $in: insightIds } });
    
    let updateCount = 0;

    if (action === 'dismiss') {
      const insights = await Insight.find(query);
      for (const insight of insights) {
        await insight.dismiss(req.user._id);
        updateCount++;
      }
    } else if (action === 'update_status' && status) {
      await Insight.updateMany(query, { status });
      updateCount = await Insight.countDocuments(query);
    } else if (action === 'delete') {
      await Insight.updateMany(query, { isActive: false });
      updateCount = await Insight.countDocuments(query);
    }

    res.json({
      success: true,
      message: `Bulk ${action} completed successfully`,
      data: { updatedCount: updateCount }
    });

  } catch (error) {
    console.error('Bulk action error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to perform bulk action'
    });
  }
});

module.exports = router;