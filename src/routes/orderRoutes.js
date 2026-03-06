const express = require('express');
const OrderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', OrderController.createOrder);
router.get('/list', OrderController.listOrders);
router.get('/:numeroPedido', OrderController.getOrder);
router.put('/:numeroPedido', authMiddleware, OrderController.updateOrder);
router.delete('/:numeroPedido', OrderController.deleteOrder);

module.exports = router;

