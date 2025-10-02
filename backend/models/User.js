const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: [true, 'Tenant ID is required'],
    index: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: 'Please enter a valid email address'
    }
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false // Don't include password in queries by default
  },
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  role: {
    type: String,
    enum: ['admin', 'manager', 'analyst', 'viewer'],
    default: 'analyst'
  },
  permissions: [{
    type: String,
    enum: [
      'properties:read', 'properties:write', 'properties:delete',
      'reports:read', 'reports:write', 'reports:delete',
      'alerts:read', 'alerts:write', 'alerts:delete',
      'insights:read', 'insights:write',
      'users:read', 'users:write', 'users:delete',
      'tenant:read', 'tenant:write'
    ]
  }],
  profile: {
    avatar: { type: String },
    phone: { type: String },
    title: { type: String },
    department: { type: String },
    bio: { type: String, maxlength: 500 }
  },
  preferences: {
    theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'light' },
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      alerts: { type: Boolean, default: true },
      reports: { type: Boolean, default: true }
    },
    dashboard: {
      defaultView: { type: String, enum: ['overview', 'properties', 'reports'], default: 'overview' },
      chartsPerPage: { type: Number, default: 6, min: 3, max: 12 }
    }
  },
  lastLogin: { type: Date },
  loginCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
  twoFactorSecret: { type: String },
  twoFactorEnabled: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for multi-tenant queries
userSchema.index({ tenantId: 1, email: 1 });
userSchema.index({ tenantId: 1, role: 1 });
userSchema.index({ tenantId: 1, isActive: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for initials
userSchema.virtual('initials').get(function() {
  return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase();
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to set default permissions based on role
userSchema.pre('save', function(next) {
  if (!this.isModified('role') && this.permissions.length > 0) return next();
  
  const rolePermissions = {
    admin: [
      'properties:read', 'properties:write', 'properties:delete',
      'reports:read', 'reports:write', 'reports:delete',
      'alerts:read', 'alerts:write', 'alerts:delete',
      'insights:read', 'insights:write',
      'users:read', 'users:write', 'users:delete',
      'tenant:read', 'tenant:write'
    ],
    manager: [
      'properties:read', 'properties:write',
      'reports:read', 'reports:write',
      'alerts:read', 'alerts:write',
      'insights:read', 'insights:write',
      'users:read'
    ],
    analyst: [
      'properties:read', 'properties:write',
      'reports:read', 'reports:write',
      'alerts:read', 'alerts:write',
      'insights:read'
    ],
    viewer: [
      'properties:read',
      'reports:read',
      'alerts:read',
      'insights:read'
    ]
  };
  
  this.permissions = rolePermissions[this.role] || rolePermissions.viewer;
  next();
});

// Instance methods
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

userSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission);
};

userSchema.methods.canAccess = function(resource, action = 'read') {
  const permission = `${resource}:${action}`;
  return this.hasPermission(permission);
};

userSchema.methods.toPublic = function() {
  const user = this.toObject();
  delete user.password;
  delete user.emailVerificationToken;
  delete user.passwordResetToken;
  delete user.passwordResetExpires;
  delete user.twoFactorSecret;
  return user;
};

userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  this.loginCount += 1;
  return this.save();
};

// Static methods
userSchema.statics.findByTenant = function(tenantId, conditions = {}) {
  return this.find({ tenantId, ...conditions });
};

userSchema.statics.findByTenantAndEmail = function(tenantId, email) {
  return this.findOne({ tenantId, email: email.toLowerCase() });
};

userSchema.statics.countByTenant = function(tenantId) {
  return this.countDocuments({ tenantId, isActive: true });
};

module.exports = mongoose.model('User', userSchema);