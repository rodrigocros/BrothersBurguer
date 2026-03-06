const OrderService = require('../services/orderService');

class OrderController {
    // POST /order
    static async createOrder(req, res) {
        try {
            const mappedData = OrderService.mapToDatabaseFormat(req.body);
            const newOrder = await OrderService.createOrder(mappedData);

            return res.status(201).json(newOrder);
        } catch (error) {
            console.error('Error creating order:', error);
            if (error.message.includes('Formato de entrada') || error.message.includes('Dados invalidos')) {
                return res.status(400).json({ error: error.message });
            }
            return res.status(500).json({ error: 'Erro interno ao criar pedido.' });
        }
    }

    // GET /order/:numeroPedido
    static async getOrder(req, res) {
        try {
            const orderId = req.params.numeroPedido;
            const order = await OrderService.getOrderById(orderId);

            if (!order) {
                return res.status(404).json({ error: 'Pedido não encontrado.' });
            }

            return res.status(200).json(order);
        } catch (error) {
            console.error('Error getting order:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar pedido.' });
        }
    }

    // GET /order/list
    static async listOrders(req, res) {
        try {
            const orders = await OrderService.listOrders();
            return res.status(200).json(orders);
        } catch (error) {
            console.error('Error listing orders:', error);
            return res.status(500).json({ error: 'Erro interno ao listar pedidos.' });
        }
    }

    // PUT /order/:numeroPedido
    static async updateOrder(req, res) {
        try {
            const orderId = req.params.numeroPedido;
            const mappedData = OrderService.mapToDatabaseFormat(req.body);

            // Usually you don't want the path parameter ID to be overridden by the body mapped ID,
            // but if the user provided one it should match. Forcing URL ID:
            mappedData.orderId = orderId;

            const updatedOrder = await OrderService.updateOrder(orderId, mappedData);

            if (!updatedOrder) {
                return res.status(404).json({ error: 'Pedido não encontrado para atualização.' });
            }

            return res.status(200).json(updatedOrder);
        } catch (error) {
            console.error('Error updating order:', error);
            if (error.message.includes('Formato de entrada') || error.message.includes('Dados invalidos')) {
                return res.status(400).json({ error: error.message });
            }
            return res.status(500).json({ error: 'Erro interno ao atualizar pedido.' });
        }
    }

    // DELETE /order/:numeroPedido
    static async deleteOrder(req, res) {
        try {
            const orderId = req.params.numeroPedido;
            const deleted = await OrderService.deleteOrder(orderId);

            if (!deleted) {
                return res.status(404).json({ error: 'Pedido não encontrado para exclusão.' });
            }

            return res.status(200).json({ message: 'Pedido excluído com sucesso.' });
        } catch (error) {
            console.error('Error deleting order:', error);
            return res.status(500).json({ error: 'Erro interno ao excluir pedido.' });
        }
    }
}

module.exports = OrderController;
