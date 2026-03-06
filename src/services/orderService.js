const db = require('../database/connection');

/**
 * Service to handle orders mapping and logic
 */
class OrderService {
    /**
     * Map from Portuguese Request format to English DB format
     */
    static mapToDatabaseFormat(payload) {
        if (!payload || typeof payload !== 'object') {
            throw new Error('Formato de entrada invalido');
        }

        const raw = String(payload.numeroPedido ?? "");
        const cleaned = raw.split(/[^0-9A-Za-z]/)[0];

        // Mapping payload structure
        const orderId = cleaned ? cleaned : Math.floor(Math.random() * 10000);
        let creationDate = payload.dataCriacao;
        if (creationDate) {
            // Ensure Date Object/String is formatted as expected
            try {
                creationDate = new Date(creationDate).toISOString();
            } catch (err) { }
        }

        const mappedData = {
            orderId: orderId,
            value: payload.valorTotal,
            creationDate: creationDate,
            items: []
        };

        if (payload.items && Array.isArray(payload.items)) {
            mappedData.items = payload.items.map(item => ({
                productId: parseInt(item.idItem, 10),
                quantity: item.quantidadeItem,
                price: item.valorItem
            }));
        }

        return mappedData;
    }

    /**
     * Insert mapped order into Database
     */
    static async createOrder(orderData) {
        const { orderId, value, creationDate, items } = orderData;

        // Simple verification
        if (!orderId || typeof value !== 'number' || !creationDate) {
            throw new Error('Dados invalidos. orderId, value ou creationDate estao faltando.');
        }

        try {
            await db.query('BEGIN');

            // Insert Order
            const insertOrderQuery = `
        INSERT INTO "Orders" ("orderId", "value", "creationDate")
        VALUES ($1, $2, $3)
        RETURNING *;
      `;
            const orderRes = await db.query(insertOrderQuery, [orderId, value, creationDate]);

            // Insert Items
            const insertedItems = [];
            const insertItemQuery = `
        INSERT INTO "Items" ("orderId", "productId", "quantity", "price")
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `;
            for (const item of items) {
                const itemRes = await db.query(insertItemQuery, [orderId, item.productId, item.quantity, item.price]);
                insertedItems.push(itemRes.rows[0]);
            }

            await db.query('COMMIT');

            const responsePayload = {
                ...orderRes.rows[0],
                items: insertedItems.map(i => ({
                    productId: i.productId,
                    quantity: i.quantity,
                    price: i.price
                }))
            };

            return responsePayload;
        } catch (e) {
            await db.query('ROLLBACK');
            throw e;
        }
    }

    /**
     * Get an order by its ID
     */
    static async getOrderById(orderId) {
        const orderQuery = `SELECT * FROM "Orders" WHERE "orderId" = $1`;
        const orderRes = await db.query(orderQuery, [orderId]);

        if (orderRes.rows.length === 0) {
            return null; // Not found
        }

        const itemsQuery = `SELECT "productId", "quantity", "price" FROM "Items" WHERE "orderId" = $1`;
        const itemsRes = await db.query(itemsQuery, [orderId]);

        return {
            ...orderRes.rows[0],
            items: itemsRes.rows
        };
    }

    /**
     * List all orders (can implement pagination using offset/limit if needed)
     */
    static async listOrders() {
        const orderQuery = `SELECT * FROM "Orders"`;
        // For simplicity of this challenge, fetching without limits, 
        // but in a production environment we'd use offset/limit.
        const orderRes = await db.query(orderQuery);

        if (orderRes.rows.length === 0) return [];

        const itemsQuery = `SELECT "orderId", "productId", "quantity", "price" FROM "Items"`;
        const itemsRes = await db.query(itemsQuery);

        // Group items by orderId
        const itemsByOrder = {};
        for (const item of itemsRes.rows) {
            if (!itemsByOrder[item.orderId]) itemsByOrder[item.orderId] = [];
            itemsByOrder[item.orderId].push({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price
            });
        }

        return orderRes.rows.map(order => ({
            ...order,
            items: itemsByOrder[order.orderId] || []
        }));
    }

    /**
     * Update an order overall (deleting existing items and replacing)
     */
    static async updateOrder(orderId, mappedData) {
        const { orderId: newOrderId, value, creationDate, items } = mappedData;

        try {
            await db.query('BEGIN');

            // Check if exists
            const existsQuery = `SELECT "orderId" FROM "Orders" WHERE "orderId" = $1`;
            const existsRes = await db.query(existsQuery, [orderId]);
            if (existsRes.rows.length === 0) {
                await db.query('ROLLBACK');
                return null; // Return null when not found
            }

            // Update Order - Forcing orderId to stay the same to avoid orphan errors
            const updateOrderQuery = `
          UPDATE "Orders"
          SET "value" = $1, "creationDate" = $2
          WHERE "orderId" = $3
          RETURNING *;
        `;
            const orderRes = await db.query(updateOrderQuery, [value, creationDate, orderId]);

            // Replace Items
            const deleteItemsQuery = `DELETE FROM "Items" WHERE "orderId" = $1`;
            await db.query(deleteItemsQuery, [orderId]);

            const insertedItems = [];
            const insertItemQuery = `
          INSERT INTO "Items" ("orderId", "productId", "quantity", "price")
          VALUES ($1, $2, $3, $4)
          RETURNING *;
        `;
            for (const item of items) {
                const itemRes = await db.query(insertItemQuery, [orderId, item.productId, item.quantity, item.price]);
                insertedItems.push(itemRes.rows[0]);
            }

            await db.query('COMMIT');

            return {
                ...orderRes.rows[0],
                items: insertedItems.map(i => ({
                    productId: i.productId,
                    quantity: i.quantity,
                    price: i.price
                }))
            };
        } catch (e) {
            await db.query('ROLLBACK');
            throw e;
        }
    }

    /**
     * Delete order completely
     */
    static async deleteOrder(orderId) {
        // Relying on CASCADE delete established in DB
        const deleteOrderQuery = `DELETE FROM "Orders" WHERE "orderId" = $1 RETURNING "orderId"`;
        const res = await db.query(deleteOrderQuery, [orderId]);
        return res.rows.length > 0;
    }
}

module.exports = OrderService;
