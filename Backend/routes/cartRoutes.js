const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticateToken } = require('../middleware/authMiddleware');
// Tất cả API giỏ hàng đều yêu cầu đăng nhập (có JWT Bearer token)
router.use(authenticateToken);
router.get('/', cartController.getCart);
router.post('/', cartController.addToCart);
router.put('/:cartItemId', cartController.updateCartItem);
router.delete('/:cartItemId', cartController.removeCartItem);
router.delete('/', cartController.clearCart);
module.exports = router;
