const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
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
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    index: true
  },
  type: {
    type: String,
    required: [true, 'Alert type is required'],
    enum: [
      'price_change',
      'market_trend', 
      'roi_threshold',
      'vacancy_alert',
      'maintenance_due',
      'lease_expiry',
      'payment_overdue',
      'market_opportunity',
      'compliance_issue',
      'performance_milestone'
    ]
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  title: {
    type: String,
    required: [true, 'Alert title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Alert message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  data: {
    // Flexible field for storing alert-specific data
    currentValue: mongoose.Schema.Types.Mixed,
    previousValue: mongoose.Schema.Types.Mixed,
    threshold: mongoose.Schema.Types.Mixed,
    metadata: mongoose.Schema.Types.Mixed
  },
  conditions: {
    // Conditions that triggered this alert
    field: { type: String },
    operator: { type: String, enum: ['>', '<', '>=', '<=', '==', '!=', 'contains', 'not_contains'] },
    value: mongoose.Schema.Types.Mixed,
    frequency: { type: String, enum: ['once', 'daily', 'weekly', 'monthly'], default: 'once' }
  },
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved', 'dismissed'],
    default: 'active'
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  acknowledgedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  acknowledgedAt: {
    type: Date
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: {
    type: Date
  },
  resolution: {
    type: String,
    maxlength: [500, 'Resolution cannot exceed 500 characters']
  },
  actions: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push', 'webhook', 'task']
    },
    target: { type: String },
    status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
    sentAt: { type: Date },
    error: { type: String }
  }],
  recurrence: {
    isRecurring: { type: Boolean, default: false },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'] },
    nextTrigger: { type: Date },
    lastTriggered: { type: Date },
    maxOccurrences: { type: Number },
    occurrenceCount: { type: Number, default: 0 }
  },
  tags: [String],
  notes: [String],
  expiresAt: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient querying
alertSchema.index({ tenantId: 1, status: 1 });
alertSchema.index({ tenantId: 1, type: 1 });
alertSchema.index({ tenantId: 1, severity: 1 });
alertSchema.index({ tenantId: 1, userId: 1 });
alertSchema.index({ tenantId: 1, propertyId: 1 });
alertSchema.index({ tenantId: 1, isRead: 1 });
alertSchema.index({ tenantId: 1, createdAt: -1 });
alertSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for age in hours
alertSchema.virtual('ageInHours').get(function() {
  return Math.floor((new Date() - this.createdAt) / (1000 * 60 * 60));
});

// Virtual for formatted severity
alertSchema.virtual('severityLabel').get(function() {
  const labels = {
    low: '🟢 Low',
    medium: '🟡 Medium', 
    high: '🟠 High',
    critical: '🔴 Critical'
  };
  return labels[this.severity] || this.severity;
});

// Pre-save middleware
alertSchema.pre('save', function(next) {
  // Set priority based on severity if not explicitly set
  if (this.isNew && this.priority === 5) {
    const severityPriority = {
      low: 3,
      medium: 5,
      high: 8,
      critical: 10
    };
    this.priority = severityPriority[this.severity] || 5;
  }
  
  // Set readAt when isRead changes to true
  if (this.isModified('isRead') && this.isRead && !this.readAt) {
    this.readAt = new Date();
  }
  
  // Set acknowledgedAt when acknowledgedBy is set
  if (this.isModified('acknowledgedBy') && this.acknowledgedBy && !this.acknowledgedAt) {
    this.acknowledgedAt = new Date();
    this.status = 'acknowledged';
  }
  
  // Set resolvedAt when resolvedBy is set
  if (this.isModified('resolvedBy') && this.resolvedBy && !this.resolvedAt) {
    this.resolvedAt = new Date();
    this.status = 'resolved';
  }
  
  next();
});

// Instance methods
alertSchema.methods.markAsRead = function(userId) {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

alertSchema.methods.acknowledge = function(userId, note) {
  this.acknowledgedBy = userId;
  this.acknowledgedAt = new Date();
  this.status = 'acknowledged';
  if (note) {
    this.notes.push(`Acknowledged: ${note}`);
  }
  return this.save();
};

alertSchema.methods.resolve = function(userId, resolution) {
  this.resolvedBy = userId;
  this.resolvedAt = new Date();
  this.status = 'resolved';
  if (resolution) {
    this.resolution = resolution;
  }
  return this.save();
};

alertSchema.methods.dismiss = function() {
  this.status = 'dismissed';
  return this.save();
};

alertSchema.methods.addAction = function(actionType, target) {
  this.actions.push({
    type: actionType,
    target: target,
    status: 'pending'
  });
  return this.save();
};

alertSchema.methods.updateActionStatus = function(actionIndex, status, error = null) {
  if (this.actions[actionIndex]) {
    this.actions[actionIndex].status = status;
    this.actions[actionIndex].sentAt = new Date();
    if (error) {
      this.actions[actionIndex].error = error;
    }
    return this.save();
  }
  return Promise.resolve(this);
};

alertSchema.methods.shouldTriggerRecurrence = function() {
  if (!this.recurrence.isRecurring) return false;
  if (this.recurrence.maxOccurrences && this.recurrence.occurrenceCount >= this.recurrence.maxOccurrences) return false;
  if (!this.recurrence.nextTrigger) return false;
  return new Date() >= this.recurrence.nextTrigger;
};

// Static methods
alertSchema.statics.findByTenant = function(tenantId, conditions = {}) {
  return this.find({ tenantId, isActive: true, ...conditions })
    .populate('userId', 'firstName lastName email')
    .populate('propertyId', 'title address.street address.city')
    .sort({ createdAt: -1 });
};

alertSchema.statics.findUnreadByTenant = function(tenantId, userId = null) {
  const conditions = { tenantId, isRead: false, isActive: true };
  if (userId) conditions.userId = userId;
  
  return this.find(conditions)
    .populate('propertyId', 'title fullAddress')
    .sort({ priority: -1, createdAt: -1 });
};

alertSchema.statics.getAlertStats = function(tenantId) {
  const pipeline = [
    { $match: { tenantId: mongoose.Types.ObjectId(tenantId), isActive: true } },
    {
      $group: {
        _id: '$severity',
        count: { $sum: 1 },
        unread: { $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] } }
      }
    }
  ];
  return this.aggregate(pipeline);
};

alertSchema.statics.createPriceChangeAlert = function(tenantId, propertyId, oldPrice, newPrice) {
  const change = ((newPrice - oldPrice) / oldPrice * 100).toFixed(2);
  const severity = Math.abs(change) > 10 ? 'high' : Math.abs(change) > 5 ? 'medium' : 'low';
  
  return this.create({
    tenantId,
    propertyId,
    type: 'price_change',
    severity,
    title: 'Property Price Change Alert',
    message: `Property price changed by ${change}% from $${oldPrice.toLocaleString()} to $${newPrice.toLocaleString()}`,
    data: {
      previousValue: oldPrice,
      currentValue: newPrice,
      changePercent: parseFloat(change)
    }
  });
};

alertSchema.statics.createROIAlert = function(tenantId, propertyId, roi, threshold) {
  const severity = roi > threshold * 1.5 ? 'high' : roi > threshold ? 'medium' : 'low';
  
  return this.create({
    tenantId,
    propertyId,
    type: 'roi_threshold',
    severity,
    title: 'ROI Threshold Alert',
    message: `Property ROI of ${roi.toFixed(2)}% ${roi > threshold ? 'exceeds' : 'falls below'} threshold of ${threshold}%`,
    data: {
      currentValue: roi,
      threshold: threshold
    }
  });
};

module.exports = mongoose.model('Alert', alertSchema);