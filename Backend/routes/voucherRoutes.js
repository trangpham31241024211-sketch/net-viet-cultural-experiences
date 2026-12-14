
const express = require('express');
const router = express.Router();

const {
    getMyVouchers,
    validateVoucherCode,
    solveJourneyPuzzle,
    redeemVoucherAfterPayment
} = require('../controllers/voucherController');

const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', authenticateToken, getMyVouchers);
router.get('/validate', authenticateToken, validateVoucherCode);
router.post('/puzzles/solve', authenticateToken, solveJourneyPuzzle);
router.post('/redeem', authenticateToken, redeemVoucherAfterPayment);

module.exports = router;
