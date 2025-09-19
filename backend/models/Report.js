const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: [true, 'Tenant ID is required'],
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  title: {
    type: String,
    required: [true, 'Report title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  type: {
    type: String,
    required: [true, 'Report type is required'],
    enum: [
      'kpi_summary',
      'property_performance',
      'market_analysis',
      'roi_analysis',
      'vacancy_report',
      'rental_income',
      'expense_analysis',
      'comparative_analysis',
      'portfolio_overview',
      'investment_insights'
    ]
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'],
    default: 'monthly' 
  },
  dateRange: {
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] }
  },
  filters: {
    propertyIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
    propertyTypes: [String],
    cities: [String],
    states: [String],
    priceRange: {
      min: { type: Number },
      max: { type: Number }
    },
    tags: [String]
  },
  data: {
    summary: {
      totalProperties: { type: Number, default: 0 },
      totalValue: { type: Number, default: 0 },
      averageROI: { type: Number, default: 0 },
      totalIncome: { type: Number, default: 0 },
      totalExpenses: { type: Number, default: 0 },
      netProfit: { type: Number, default: 0 },
      occupancyRate: { type: Number, default: 0 },
      averageDaysOnMarket: { type: Number, default: 0 }
    },
    kpis: [{
      name: { type: String, required: true },
      value: { type: Number, required: true },
      unit: { type: String, default: '' },
      change: { type: Number }, // % change from previous period
      trend: { type: String, enum: ['up', 'down', 'stable'] },
      target: { type: Number },
      category: { type: String }
    }],
    charts: [{
      type: { type: String, enum: ['line', 'bar', 'pie', 'doughnut', 'area'] },
      title: { type: String },
      data: mongoose.Schema.Types.Mixed,
      options: mongoose.Schema.Types.Mixed
    }],
    tables: [{
      title: { type: String },
      headers: [String],
      rows: [[mongoose.Schema.Types.Mixed]]
    }],
    insights: [{
      type: { type: String, enum: ['positive', 'negative', 'neutral', 'warning'] },
      title: { type: String },
      description: { type: String },
      impact: { type: String, enum: ['low', 'medium', 'high'] },
      recommendation: { type: String }
    }]
  },
  metadata: {
    generationTime: { type: Number }, // Time taken to generate in ms
    dataPoints: { type: Number },
    propertiesAnalyzed: { type: Number },
    version: { type: String, default: '1.0' },
    parameters: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['generating', 'completed', 'failed', 'scheduled'],
    default: 'generating'
  },
  format: {
    type: String,
    enum: ['json', 'pdf', 'excel', 'csv'],
    default: 'json'
  },
  schedule: {
    isScheduled: { type: Boolean, default: false },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'quarterly'] },
    nextRun: { type: Date },
    lastRun: { type: Date },
    recipients: [String], // Email addresses
    isActive: { type: Boolean, default: true }
  },
  sharing: {
    isPublic: { type: Boolean, default: false },
    sharedWith: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      permissions: { type: String, enum: ['view', 'edit'], default: 'view' },
      sharedAt: { type: Date, default: Date.now }
    }],
    publicLink: { type: String },
    linkExpires: { type: Date }
  },
  fileUrl: { type: String }, // For PDF/Excel reports
  fileSize: { type: Number }, // File size in bytes
  error: { type: String }, // Error message if generation failed
  tags: [String],
  notes: [String],
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient querying
reportSchema.index({ tenantId: 1, type: 1 });
reportSchema.index({ tenantId: 1, userId: 1 });
reportSchema.index({ tenantId: 1, status: 1 });
reportSchema.index({ tenantId: 1, createdAt: -1 });
reportSchema.index({ tenantId: 1, 'dateRange.startDate': 1, 'dateRange.endDate': 1 });
reportSchema.index({ 'schedule.nextRun': 1 });

// Virtual for report duration in days
reportSchema.virtual('durationDays').get(function() {
  if (!this.dateRange.startDate || !this.dateRange.endDate) return 0;
  return Math.ceil((this.dateRange.endDate - this.dateRange.startDate) / (1000 * 60 * 60 * 24));
});

// Virtual for formatted period
reportSchema.virtual('periodLabel').get(function() {
  const labels = {
    daily: 'Daily Report',
    weekly: 'Weekly Report', 
    monthly: 'Monthly Report',
    quarterly: 'Quarterly Report',
    yearly: 'Annual Report',
    custom: 'Custom Report'
  };
  return labels[this.period] || 'Report';
});

// Pre-save middleware
reportSchema.pre('save', function(next) {
  // Validate date range
  if (this.dateRange.startDate >= this.dateRange.endDate) {
    return next(new Error('End date must be after start date'));
  }
  
  // Calculate net profit
  if (this.data.summary.totalIncome && this.data.summary.totalExpenses) {
    this.data.summary.netProfit = this.data.summary.totalIncome - this.data.summary.totalExpenses;
  }
  
  // Set metadata
  if (this.isNew) {
    this.metadata.generationTime = Date.now();
  }
  
  next();
});

// Instance methods
reportSchema.methods.markAsCompleted = function() {
  this.status = 'completed';
  this.metadata.generationTime = Date.now() - this.metadata.generationTime;
  return this.save();
};

reportSchema.methods.markAsFailed = function(error) {
  this.status = 'failed';
  this.error = error;
  return this.save();
};

reportSchema.methods.addKPI = function(name, value, unit = '', change = null) {
  this.data.kpis.push({
    name,
    value,
    unit,
    change,
    trend: change > 0 ? 'up' : change < 0 ? 'down' : 'stable'
  });
  return this;
};

reportSchema.methods.addChart = function(type, title, data, options = {}) {
  this.data.charts.push({
    type,
    title,
    data,
    options
  });
  return this;
};

reportSchema.methods.addInsight = function(type, title, description, impact = 'medium', recommendation = '') {
  this.data.insights.push({
    type,
    title,
    description,
    impact,
    recommendation
  });
  return this;
};

reportSchema.methods.shareWith = function(userId, permissions = 'view') {
  const existingShare = this.sharing.sharedWith.find(s => s.userId.toString() === userId.toString());
  
  if (existingShare) {
    existingShare.permissions = permissions;
  } else {
    this.sharing.sharedWith.push({
      userId,
      permissions
    });
  }
  
  return this.save();
};

reportSchema.methods.generatePublicLink = function(expiresInDays = 30) {
  this.sharing.isPublic = true;
  this.sharing.publicLink = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  this.sharing.linkExpires = new Date(Date.now() + (expiresInDays * 24 * 60 * 60 * 1000));
  return this.save();
};

reportSchema.methods.calculateROITrend = function() {
  const roiKPI = this.data.kpis.find(kpi => kpi.name.toLowerCase().includes('roi'));
  if (!roiKPI) return 'stable';
  
  return roiKPI.change > 2 ? 'up' : roiKPI.change < -2 ? 'down' : 'stable';
};

// Static methods
reportSchema.statics.findByTenant = function(tenantId, conditions = {}) {
  return this.find({ tenantId, isActive: true, ...conditions })
    .populate('userId', 'firstName lastName')
    .sort({ createdAt: -1 });
};

reportSchema.statics.findScheduledReports = function() {
  return this.find({
    'schedule.isScheduled': true,
    'schedule.isActive': true,
    'schedule.nextRun': { $lte: new Date() }
  }).populate('tenantId userId');
};

reportSchema.statics.getReportStats = function(tenantId, period = 'monthly') {
  const pipeline = [
    { $match: { tenantId: mongoose.Types.ObjectId(tenantId), isActive: true } },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        avgGenTime: { $avg: '$metadata.generationTime' },
        latestReport: { $max: '$createdAt' }
      }
    }
  ];
  return this.aggregate(pipeline);
};

reportSchema.statics.createKPIReport = function(tenantId, userId, dateRange, properties) {
  // Calculate KPIs from properties data
  const totalProperties = properties.length;
  const totalValue = properties.reduce((sum, p) => sum + (p.financial.listPrice || 0), 0);
  const totalIncome = properties.reduce((sum, p) => sum + ((p.financial.rentPrice || 0) * 12), 0);
  const averageROI = properties.reduce((sum, p) => sum + (p.metrics.roi || 0), 0) / totalProperties;
  const occupancyRate = properties.filter(p => p.status === 'rented').length / totalProperties * 100;
  
  return this.create({
    tenantId,
    userId,
    title: 'KPI Summary Report',
    type: 'kpi_summary',
    dateRange,
    data: {
      summary: {
        totalProperties,
        totalValue,
        totalIncome,
        averageROI,
        occupancyRate
      },
      kpis: [
        { name: 'Total Properties', value: totalProperties, unit: '' },
        { name: 'Portfolio Value', value: totalValue, unit: '$' },
        { name: 'Annual Income', value: totalIncome, unit: '$' },
        { name: 'Average ROI', value: averageROI, unit: '%' },
        { name: 'Occupancy Rate', value: occupancyRate, unit: '%' }
      ]
    },
    status: 'completed'
  });
};

module.exports = mongoose.model('Report', reportSchema);