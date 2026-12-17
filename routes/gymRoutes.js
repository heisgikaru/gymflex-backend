const express = require('express');
const router = express.Router();

const { 
    getGyms, 
    getGymById, 
    createGym, 
    updateGym, 
    deleteGym 
} = require('../controllers/gymController');

const { protect } = require('../middleware/authMiddleware');

router.get('/', getGyms);
router.get('/:id', getGymById);

router.post('/', protect, createGym);
router.put('/:id', protect, updateGym);
router.delete('/:id', protect, deleteGym);

module.exports = router;