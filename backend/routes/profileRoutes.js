const express = require('express');
const {
  getProfile,
  createProfile,
  updateProfile,
} = require('../controllers/profileController');
const {
  createProfileValidator,
  updateProfileValidator,
} = require('../validators/profileValidators');
const validateRequest = require('../middleware/validateRequest');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getProfile);
router.post('/', createProfileValidator, validateRequest, createProfile);
router.put('/', updateProfileValidator, validateRequest, updateProfile);

// Guard explicit userId route attempts to prevent cross-citizen access
router.get('/:userId', getProfile);
router.put('/:userId', updateProfileValidator, validateRequest, updateProfile);

module.exports = router;
