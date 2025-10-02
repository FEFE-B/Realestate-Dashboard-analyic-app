const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: [true, 'Tenant ID is required'],
    index: true
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    index: true
  },
  type: {
    type: String,
    required: [true, 'Insight type is required'],
    enum: [
      'hot_investment',
      'high_yield',
      'emerging_market',
      'price_drop',
      'roi_opportunity',
      'cash_flow_positive',
      'undervalued',
      'market_trend',
      'performance_alert',
      'recommendation'
    ]
  },
  category: {
    type: String,
    enum: ['investment', 'market', 'performance', 'opportunity', 'risk', 'trend'],
    default: 'investment'
  },
  title: {
    type: String,
    required: [true, 'Insight title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Insight description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  confidenceScore: {
    type: Number,
    required: [true, 'Confidence score is required'],
    min: [0, 'Confidence score must be between 0 and 100'],
    max: [100, 'Confidence score must be between 0 and 100']
  },
  impact: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  metrics: {
    roi: { type: Number },
    priceGrowth: { type: Number },
    rentalYield: { type: Number },
    capRate: { type: Number },
    cashFlow: { type: Number },
    marketValue: { type: Number },
    comparison: {
      marketAverage: { type: Number },
      percentageDifference: { type: Number },
      rank: { type: Number }
    }
  },
  analysis: {
    marketConditions: { type: String },
    riskFactors: [String],
    opportunities: [String],
    recommendations: [String],
    timeframe: { type: String }, // e.g., "3-6 months", "1-2 years"
    investmentAmount: { type: Number },
    expectedReturn: { type: Number }
  },
  data: {
    // Raw data used to generate the insight
    currentPrice: { type: Number },
    historicalPrices: [Number],
    marketComparisons: [{
      property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
      metric: { type: String },
      value: { type: Number }
    }],
    trends: [{
      period: { type: String },
      change: { type: Number },
      direction: { type: String, enum: ['up', 'down', 'stable'] }
    }]
  },
  location: {
    suburb: { type: String },
    city: { type: String },
    state: { type: String },
    marketStats: {
      averagePrice: { type: Number },
      medianPrice: { type: Number },
      priceGrowth: { type: Number },
      inventory: { type: Number },
      daysOnMarket: { type: Number }
    }
  },
  tags: [String],
  status: {
    type: String,
    enum: ['active', 'viewed', 'acted_upon', 'dismissed', 'expired'],
    default: 'active'
  },
  actions: [{
    type: { type: String, enum: ['view_property', 'schedule_inspection', 'contact_agent', 'add_to_watchlist'] },
    label: { type: String },
    url: { type: String },
    metadata: mongoose.Schema.Types.Mixed
  }],
  interactions: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, enum: ['viewed', 'clicked', 'shared', 'bookmarked'] },
    timestamp: { type: Date, default: Date.now },
    metadata: mongoose.Schema.Types.Mixed
  }],
  validUntil: {
    type: Date,
    default: function() {
      // Default validity: 30 days from creation
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    algorithm: { type: String, default: 'heuristic_v1' },
    version: { type: String, default: '1.0' },
    generatedAt: { type: Date, default: Date.now },
    processingTime: { type: Number }, // in milliseconds
    dataPoints: { type: Number },
    sources: [String]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient querying
insightSchema.index({ tenantId: 1, type: 1 });
insightSchema.index({ tenantId: 1, category: 1 });
insightSchema.index({ tenantId: 1, confidenceScore: -1 });
insightSchema.index({ tenantId: 1, priority: -1 });
insightSchema.index({ tenantId: 1, status: 1 });
insightSchema.index({ tenantId: 1, createdAt: -1 });
insightSchema.index({ propertyId: 1 });
insightSchema.index({ validUntil: 1 }, { expireAfterSeconds: 0 });

// Virtual for formatted confidence
insightSchema.virtual('confidenceLevel').get(function() {
  if (this.confidenceScore >= 85) return 'Very High';
  if (this.confidenceScore >= 70) return 'High';
  if (this.confidenceScore >= 50) return 'Medium';
  if (this.confidenceScore >= 30) return 'Low';
  return 'Very Low';
});

// Virtual for icon based on type
insightSchema.virtual('icon').get(function() {
  const icons = {
    hot_investment: '🔥',
    high_yield: '💰',
    emerging_market: '📈',
    price_drop: '📉',
    roi_opportunity: '💎',
    cash_flow_positive: '💵',
    undervalued: '⭐',
    market_trend: '📊',
    performance_alert: '⚠️',
    recommendation: '💡'
  };
  return icons[this.type] || '💡';
});

// Virtual for age in days
insightSchema.virtual('ageInDays').get(function() {
  return Math.floor((new Date() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Pre-save middleware
insightSchema.pre('save', function(next) {
  // Set priority based on confidence score and impact
  if (this.isNew) {
    const impactMultiplier = { low: 0.8, medium: 1.0, high: 1.2 };
    const basePriority = Math.floor(this.confidenceScore / 10);
    this.priority = Math.min(10, Math.max(1, Math.floor(basePriority * impactMultiplier[this.impact])));
  }
  
  // Update status if expired
  if (this.validUntil && new Date() > this.validUntil && this.status === 'active') {
    this.status = 'expired';
  }
  
  next();
});

// Instance methods
insightSchema.methods.markAsViewed = function(userId) {
  this.interactions.push({
    userId,
    action: 'viewed'
  });
  
  if (this.status === 'active') {
    this.status = 'viewed';
  }
  
  return this.save();
};

insightSchema.methods.markAsActedUpon = function(userId, action, metadata = {}) {
  this.interactions.push({
    userId,
    action,
    metadata
  });
  
  this.status = 'acted_upon';
  return this.save();
};

insightSchema.methods.dismiss = function(userId) {
  this.status = 'dismissed';
  this.interactions.push({
    userId,
    action: 'dismissed'
  });
  return this.save();
};

insightSchema.methods.isValid = function() {
  return this.isActive && new Date() <= this.validUntil;
};

insightSchema.methods.addAction = function(type, label, url, metadata = {}) {
  this.actions.push({
    type,
    label,
    url,
    metadata
  });
  return this;
};

insightSchema.methods.getRecommendation = function() {
  return this.analysis.recommendations.join(' ') || this.description;
};

// Static methods
insightSchema.statics.findByTenant = function(tenantId, conditions = {}) {
  return this.find({ 
    tenantId, 
    isActive: true,
    validUntil: { $gte: new Date() },
    ...conditions 
  })
  .populate('propertyId', 'title address financial.listPrice')
  .sort({ priority: -1, confidenceScore: -1, createdAt: -1 });
};

insightSchema.statics.findByType = function(tenantId, type) {
  return this.find({ 
    tenantId, 
    type, 
    isActive: true,
    validUntil: { $gte: new Date() }
  })
  .populate('propertyId')
  .sort({ confidenceScore: -1 });
};

insightSchema.statics.generateHotInvestmentInsight = function(tenantId, property, marketAverage) {
  const roi = property.metrics.roi || 0;
  const priceGrowth = property.metrics.appreciation || 0;
  
  // Heuristic: Hot investment if ROI > 8% AND price growth > 5%
  if (roi > 8 && priceGrowth > 5) {
    const confidenceScore = Math.min(95, 70 + (roi - 8) * 2 + (priceGrowth - 5) * 3);
    
    return this.create({
      tenantId,
      propertyId: property._id,
      type: 'hot_investment',
      category: 'investment',
      title: 'Hot Investment Opportunity',
      description: `This property shows exceptional potential with ROI of ${roi.toFixed(1)}% and price growth of ${priceGrowth.toFixed(1)}%. Market conditions are favorable for investment with returns significantly above average.`,
      confidenceScore,
      impact: 'high',
      metrics: {
        roi,
        priceGrowth,
        marketValue: property.financial.listPrice,
        comparison: {
          marketAverage: marketAverage.roi,
          percentageDifference: ((roi - marketAverage.roi) / marketAverage.roi * 100)
        }
      },
      analysis: {
        marketConditions: 'Favorable',
        opportunities: [
          'Above-average ROI potential',
          'Strong price appreciation trend',
          'Market outperformance'
        ],
        recommendations: [
          'Consider making an offer soon',
          'Conduct thorough due diligence',
          'Evaluate financing options'
        ],
        timeframe: '3-6 months',
        expectedReturn: roi
      },
      location: {
        suburb: property.address.city,
        city: property.address.city,
        state: property.address.state
      },
      actions: [
        {
          type: 'view_property',
          label: 'View Property Details',
          url: `/properties/${property._id}`
        },
        {
          type: 'schedule_inspection',
          label: 'Schedule Inspection',
          url: `/properties/${property._id}/schedule`
        }
      ]
    });
  }
  
  return null;
};

insightSchema.statics.generateHighYieldInsight = function(tenantId, property, marketAverage) {
  const rentalYield = property.metrics.rentalYield || 0;
  
  // Heuristic: High yield if rental yield > 6%
  if (rentalYield > 6) {
    const confidenceScore = Math.min(90, 60 + (rentalYield - 6) * 4);
    
    return this.create({
      tenantId,
      propertyId: property._id,
      type: 'high_yield',
      category: 'investment',
      title: 'High Rental Yield Property',
      description: `Excellent rental return potential with yield of ${rentalYield.toFixed(1)}%. This property offers strong passive income opportunities with rental returns above market average.`,
      confidenceScore,
      impact: 'medium',
      metrics: {
        rentalYield,
        cashFlow: property.metrics.cashFlow,
        marketValue: property.financial.listPrice
      },
      analysis: {
        opportunities: [
          'Strong rental income potential',
          'Positive cash flow property',
          'Above-average yield'
        ],
        recommendations: [
          'Verify rental market demand',
          'Check local rental regulations',
          'Consider property management costs'
        ],
        timeframe: '6-12 months'
      }
    });
  }
  
  return null;
};

insightSchema.statics.getInsightStats = function(tenantId) {
  const pipeline = [
    { $match: { tenantId: mongoose.Types.ObjectId(tenantId), isActive: true } },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        avgConfidence: { $avg: '$confidenceScore' },
        highPriority: { $sum: { $cond: [{ $gte: ['$priority', 8] }, 1, 0] } }
      }
    }
  ];
  return this.aggregate(pipeline);
};

module.exports = mongoose.model('Insight', insightSchema);