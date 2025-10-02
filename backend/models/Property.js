const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: [true, 'Tenant ID is required'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Property title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  type: {
    type: String,
    required: [true, 'Property type is required'],
    enum: ['residential', 'commercial', 'industrial', 'land', 'mixed-use'],
    default: 'residential'
  },
  subtype: {
    type: String,
    enum: ['house', 'apartment', 'condo', 'townhouse', 'office', 'retail', 'warehouse', 'vacant-land', 'farm']
  },
  status: {
    type: String,
    enum: ['available', 'rented', 'sold', 'under-contract', 'off-market'],
    default: 'available'
  },
  address: {
    street: { type: String, required: [true, 'Street address is required'] },
    city: { type: String, required: [true, 'City is required'] },
    state: { type: String, required: [true, 'State is required'] },
    zipCode: { type: String, required: [true, 'ZIP code is required'] },
    country: { type: String, default: 'US' },
    coordinates: {
      latitude: { type: Number },
      longitude: { type: Number }
    }
  },
  financial: {
    listPrice: { type: Number, required: [true, 'List price is required'], min: 0 },
    salePrice: { type: Number, min: 0 },
    rentPrice: { type: Number, min: 0 },
    expenses: {
      taxes: { type: Number, default: 0 },
      insurance: { type: Number, default: 0 },
      maintenance: { type: Number, default: 0 },
      management: { type: Number, default: 0 },
      utilities: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
    },
    mortgageInfo: {
      principal: { type: Number },
      interestRate: { type: Number },
      term: { type: Number }, // in months
      downPayment: { type: Number }
    }
  },
  details: {
    bedrooms: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    squareFeet: { type: Number, min: 0 },
    lotSize: { type: Number, min: 0 },
    yearBuilt: { type: Number, min: 1800, max: new Date().getFullYear() + 5 },
    parking: { type: Number, default: 0 },
    floors: { type: Number, default: 1 },
    features: [String] // e.g., ['pool', 'garage', 'fireplace']
  },
  images: [{
    url: { type: String, required: true },
    caption: { type: String },
    isPrimary: { type: Boolean, default: false },
    order: { type: Number, default: 0 }
  }],
  metrics: {
    roi: { type: Number }, // Return on Investment %
    capRate: { type: Number }, // Capitalization Rate %
    cashFlow: { type: Number }, // Monthly cash flow
    appreciation: { type: Number }, // Annual appreciation %
    rentalYield: { type: Number }, // Rental yield %
    pricePerSquareFoot: { type: Number },
    daysOnMarket: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    inquiryCount: { type: Number, default: 0 }
  },
  dates: {
    listed: { type: Date, default: Date.now },
    sold: { type: Date },
    rented: { type: Date },
    lastInspection: { type: Date },
    nextInspection: { type: Date }
  },
  agent: {
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    company: { type: String }
  },
  tenant_info: {
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    leaseStart: { type: Date },
    leaseEnd: { type: Date },
    monthlyRent: { type: Number }
  },
  notes: [String],
  tags: [String],
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient querying
propertySchema.index({ tenantId: 1, status: 1 });
propertySchema.index({ tenantId: 1, type: 1 });
propertySchema.index({ tenantId: 1, 'address.city': 1 });
propertySchema.index({ tenantId: 1, 'address.state': 1 });
propertySchema.index({ tenantId: 1, 'financial.listPrice': 1 });
propertySchema.index({ tenantId: 1, createdAt: -1 });
propertySchema.index({ 'address.coordinates': '2dsphere' });

// Virtual for full address
propertySchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}`;
});

// Virtual for monthly expenses total
propertySchema.virtual('totalMonthlyExpenses').get(function() {
  const expenses = this.financial.expenses;
  return expenses.taxes + expenses.insurance + expenses.maintenance + 
         expenses.management + expenses.utilities + expenses.other;
});

// Virtual for estimated monthly profit
propertySchema.virtual('estimatedMonthlyProfit').get(function() {
  return (this.financial.rentPrice || 0) - this.totalMonthlyExpenses;
});

// Pre-save middleware to calculate metrics
propertySchema.pre('save', function(next) {
  // Calculate price per square foot
  if (this.financial.listPrice && this.details.squareFeet) {
    this.metrics.pricePerSquareFoot = this.financial.listPrice / this.details.squareFeet;
  }
  
  // Calculate rental yield
  if (this.financial.rentPrice && this.financial.listPrice) {
    const annualRent = this.financial.rentPrice * 12;
    this.metrics.rentalYield = (annualRent / this.financial.listPrice) * 100;
  }
  
  // Calculate cash flow
  if (this.financial.rentPrice) {
    this.metrics.cashFlow = this.estimatedMonthlyProfit;
  }
  
  // Update days on market
  if (this.dates.listed && this.status === 'available') {
    const today = new Date();
    const listedDate = new Date(this.dates.listed);
    this.metrics.daysOnMarket = Math.floor((today - listedDate) / (1000 * 60 * 60 * 24));
  }
  
  next();
});

// Instance methods
propertySchema.methods.calculateROI = function(annualAppreciation = 3) {
  if (!this.financial.listPrice) return 0;
  
  const annualRent = (this.financial.rentPrice || 0) * 12;
  const totalExpenses = this.totalMonthlyExpenses * 12;
  const netIncome = annualRent - totalExpenses;
  const appreciation = this.financial.listPrice * (annualAppreciation / 100);
  const totalReturn = netIncome + appreciation;
  
  return (totalReturn / this.financial.listPrice) * 100;
};

propertySchema.methods.isRentable = function() {
  return ['available', 'rented'].includes(this.status) && this.financial.rentPrice > 0;
};

propertySchema.methods.isProfitable = function() {
  return this.estimatedMonthlyProfit > 0;
};

propertySchema.methods.incrementView = function() {
  this.metrics.viewCount += 1;
  return this.save();
};

propertySchema.methods.incrementInquiry = function() {
  this.metrics.inquiryCount += 1;
  return this.save();
};

// Static methods
propertySchema.statics.findByTenant = function(tenantId, conditions = {}) {
  return this.find({ tenantId, isActive: true, ...conditions });
};

propertySchema.statics.getAveragePrice = function(tenantId, filters = {}) {
  const pipeline = [
    { $match: { tenantId: mongoose.Types.ObjectId(tenantId), isActive: true, ...filters } },
    { $group: { _id: null, avgPrice: { $avg: '$financial.listPrice' } } }
  ];
  return this.aggregate(pipeline);
};

propertySchema.statics.getMarketStats = function(tenantId) {
  const pipeline = [
    { $match: { tenantId: mongoose.Types.ObjectId(tenantId), isActive: true } },
    {
      $group: {
        _id: null,
        totalProperties: { $sum: 1 },
        avgPrice: { $avg: '$financial.listPrice' },
        avgRent: { $avg: '$financial.rentPrice' },
        avgROI: { $avg: '$metrics.roi' },
        avgDaysOnMarket: { $avg: '$metrics.daysOnMarket' }
      }
    }
  ];
  return this.aggregate(pipeline);
};

module.exports = mongoose.model('Property', propertySchema);