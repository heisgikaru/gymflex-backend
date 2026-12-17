const Gym = require('../models/Gym');

// @desc Get all gyms near a location
const getGyms = async (req, res) => {
    try {
        const { lng, lat, maxDistance = 50000 } = req.query;
        let query = {};

        if (lng && lat) {
            query.location = {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(lng), parseFloat(lat)],
                    },
                    $maxDistance: parseInt(maxDistance),
                },
            };
        }

        // THIS IS THE FIX FOR THE NAME: .populate('host', 'name')
        const gyms = await Gym.find(query).populate('host', 'name');
        res.status(200).json({ success: true, count: gyms.length, data: gyms });
    } catch (error) {
        console.error('Error fetching gyms:', error);
        res.status(500).json({ message: 'Server Error fetching gyms' });
    }
};

// @desc Get single gym by ID
const getGymById = async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id);
        if (!gym) {
            return res.status(404).json({ message: 'Gym not found' });
        }
        res.status(200).json(gym);
    } catch (error) {
        console.error('Error fetching gym:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc Create a new gym listing
const createGym = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required. Please log in again.' });
        }

        const hostId = req.user._id || req.user.id;
        const { name, description, dayPassPrice, capacityLimit, location } = req.body;

        let lng, lat;
        if (location && Array.isArray(location.coordinates)) {
            lng = parseFloat(location.coordinates[0]);
            lat = parseFloat(location.coordinates[1]);
        }

        if (isNaN(lng) || isNaN(lat)) {
            return res.status(400).json({ message: 'Valid latitude and longitude coordinates are required.' });
        }

        const newGym = new Gym({
            name,
            description,
            dayPassPrice: Number(dayPassPrice),
            capacityLimit: Number(capacityLimit),
            host: hostId,
            location: {
                type: 'Point',
                coordinates: [lng, lat]
            }
        });

        const savedGym = await newGym.save();
        res.status(201).json(savedGym);
    } catch (error) {
        console.error('Error in createGym controller:', error);
        res.status(500).json({ message: error.message || 'Error creating gym listing' });
    }
};

// @desc Update a gym listing
const updateGym = async (req, res) => {
    try {
        let gym = await Gym.findById(req.params.id);
        if (!gym) return res.status(404).json({ message: 'Gym not found' });

        if (gym.host.toString() !== (req.user.id || req.user._id).toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        gym = await Gym.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.status(200).json(gym);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a gym
// @route   DELETE /api/gyms/:id
// @access  Private (Host only)
const deleteGym = async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({ message: 'Gym not found' });
        }

        // Security check: Make sure the person deleting it is the host who created it
        if (gym.host.toString() !== (req.user._id || req.user.id).toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this gym' });
        }

        await gym.deleteOne();

        res.status(200).json({ message: 'Gym successfully deleted' });
    } catch (error) {
        console.error('Error deleting gym:', error);
        res.status(500).json({ message: 'Server error deleting gym' });
    }
};

// Single, clean export block
module.exports = {
    getGyms,
    getGymById,
    createGym,
    updateGym,
    deleteGym
};