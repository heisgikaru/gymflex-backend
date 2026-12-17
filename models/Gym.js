const mongoose = require('mongoose');

const gymSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true, 'Gym name is required'] 
    },
    description: { 
        type: String, 
        required: [true, 'Description is required'] 
    },
    dayPassPrice: { 
        type: Number, 
        required: [true, 'Day pass price is required'] 
    },
    capacityLimit: { 
        type: Number, 
        required: [true, 'Capacity limit is required'] 
    },
    host: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: [true, 'Host user reference is required'] 
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: [true, 'Location coordinates are required']
        }
    }
}, { timestamps: true });

// Create 2dsphere index for spatial queries
gymSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Gym', gymSchema);