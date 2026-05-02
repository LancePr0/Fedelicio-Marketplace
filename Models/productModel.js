const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'A product must have a name'],
    unique: true,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'A product must have a price']
  },
  priceDiscount: {
    type: Number,
    validate: {
      validator: function(val) {
        return val < this.price;
      },
      message: 'Discount price ({VALUE}) should be below the regular price'
    }
  },
  category: {
    type: String,
    required: [true, 'A product must have a category'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [50, 'Description must not exceed 50 characters']
  },
  seller: {
    type: String,
    required: [true, 'A product must have a seller'],
    trim: true
  },
  productSlug: String,
  premiumProducts: {
    type: Boolean,
    default: false
  },
  postedDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// VIRTUAL PROPERTY - days posted
productSchema.virtual('daysPosted').get(function() {
  if (!this.postedDate) return null;
  const today = new Date();
  const posted = new Date(this.postedDate);
  const diffTime = Math.abs(today - posted);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// DOCUMENT MIDDLEWARE - runs before .save() and .create()
productSchema.pre('save', function() {
  this.productSlug = slugify(this.name, { lower: false }).toUpperCase();
});

// QUERY MIDDLEWARE - only get premiumProducts = false
productSchema.pre(/^find/, function() {
  this.where({ premiumProducts: { $ne: true } });
});

// AGGREGATE MIDDLEWARE - only show premiumProducts = false
productSchema.pre('aggregate', function() {
  this.pipeline().unshift({
    $match: { premiumProducts: { $ne: true } }
  });
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;