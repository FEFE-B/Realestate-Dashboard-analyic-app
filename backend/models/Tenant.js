const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tenant name is required'],
    trim: true,
    maxlength: [100, 'Tenant name cannot exceed 100 characters']
  },
  organization: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true,
    maxlength: [200, 'Organization name cannot exceed 200 characters']
  },
  domain: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return !v || /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]*\.[a-zA-Z]{2,}$/.test(v);
      },
      message: 'Please enter a valid domain name'
    }
  },
  subdomain: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return !v || /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]*$/.test(v);
      },
      message: 'Subdomain can only contain alphanumeric characters and hyphens'
    }
  },
  settings: {
    branding: {
      primaryColor: { type: String, default: '#3B82F6' },
      secondaryColor: { type: String, default: '#1F2937' },
      logo: { type: String },
      favicon: { type: String }
    },
    features: {
      insights: { type: Boolean, default: true },
      reports: { type: Boolean, default: true },
      alerts: { type: Boolean, default: true },
      multiUser: { type: Boolean, default: false }
    },
    limits: {
      maxUsers: { type: Number, default: 5 },
      maxProperties: { type: Number, default: 1000 },
      maxReports: { type: Number, default: 100 }
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'cancelled'],
      default: 'active'
    },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    billingEmail: { type: String }
  },
  contact: {
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      lowercase: true,
      validate: {
        validator: function(v) {
          return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
        },
        message: 'Please enter a valid email address'
      }
    },
    phone: { type: String },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      zipCode: { type: String },
      country: { type: String, default: 'US' }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    industry: { type: String },
    size: {
      type: String,
      enum: ['startup', 'small', 'medium', 'large', 'enterprise']
    },
    source: { type: String }, // How they found us
    notes: { type: String }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
tenantSchema.index({ organization: 1 });
tenantSchema.index({ 'contact.email': 1 });
tenantSchema.index({ domain: 1 });
tenantSchema.index({ subdomain: 1 });
tenantSchema.index({ isActive: 1 });
tenantSchema.index({ 'subscription.status': 1 });

// Virtual for full organization display name
tenantSchema.virtual('displayName').get(function() {
  return `${this.name} (${this.organization})`;
});

// Pre-save middleware to generate subdomain if not provided
tenantSchema.pre('save', function(next) {
  if (!this.subdomain && this.organization) {
    this.subdomain = this.organization
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

// Instance methods
tenantSchema.methods.isFeatureEnabled = function(feature) {
  return this.settings.features[feature] === true;
};

tenantSchema.methods.hasReachedLimit = function(resource) {
  // This would be implemented with actual counts from the database
  return false; // For now, always return false
};

tenantSchema.methods.toPublic = function() {
  const tenant = this.toObject();
  delete tenant.settings.limits;
  delete tenant.subscription.billingEmail;
  delete tenant.metadata.notes;
  return tenant;
};

// Static methods
tenantSchema.statics.findByDomain = function(domain) {
  return this.findOne({
    $or: [
      { domain: domain },
      { subdomain: domain.split('.')[0] }
    ],
    isActive: true
  });
};

tenantSchema.statics.findActiveByOrganization = function(organization) {
  return this.findOne({
    organization: new RegExp(organization, 'i'),
    isActive: true
  });
};

module.exports = mongoose.model('Tenant', tenantSchema);