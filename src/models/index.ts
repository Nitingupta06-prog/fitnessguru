import mongoose from 'mongoose';

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  image: {
    type: String,
    optional: true,
  },
  clerkId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
}, {
  timestamps: true,
});

// Plan Schema
const planSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  workoutPlan: {
    schedule: [String],
    exercises: [{
      day: String,
      routines: [{
        name: String,
        sets: Number,
        reps: Number,
        duration: String,
        description: String,
        exercises: [String],
      }]
    }]
  },
  dietPlan: {
    dailyCalories: {
      type: Number,
      required: true,
    },
    dailyNutrients: {
      protein: {
        type: Number,
        required: true,
      },
      carbs: {
        type: Number,
        required: true,
      },
      fats: {
        type: Number,
        required: true,
      },
      fiber: {
        type: Number,
        required: true,
      }
    },
    meals: [{
      name: String,
      foods: [String],
    }]
  },
  isActive: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Create indexes for faster queries
planSchema.index({ userId: 1 });
planSchema.index({ isActive: 1 });
planSchema.index({ userId: 1, isActive: 1 });

// Export models
export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Plan = mongoose.models.Plan || mongoose.model('Plan', planSchema);