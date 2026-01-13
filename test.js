const request = require('supertest');
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const dataFile = path.join(__dirname, 'data.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFile)) {
    const initialData = {
        users: [
            { id: 1, name: 'John Doe', email: 'john@example.com' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
        ],
        products: [
            { id: 1, name: 'Laptop', price: 999.99, stock: 5 },
            { id: 2, name: 'Mouse', price: 29.99, stock: 50 }
        ],
        orders: [
            { id: 1, userId: 1, productId: 1, quantity: 2, status: 'completed' }
        ]
    };
    fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2));
}

// Helper functions
const readData = () => JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const writeData = (data) => fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));

// USERS CRUD
app.get('/users', (req, res) => {
    const data = readData();
    res.json(data.users);
});

app.get('/users/:id', (req, res) => {
    const data = readData();
    const user = data.users.find(u => u.id === parseInt(req.params.id));
    user ? res.json(user) : res.status(404).json({ error: 'User not found' });
});

app.post('/users', (req, res) => {
    const data = readData();
    const newUser = { id: Math.max(...data.users.map(u => u.id), 0) + 1, ...req.body };
    data.users.push(newUser);
    writeData(data);
    res.status(201).json(newUser);
});

app.put('/users/:id', (req, res) => {
    const data = readData();
    const user = data.users.find(u => u.id === parseInt(req.params.id));
    if (!user) return res.status(404).json({ error: 'User not found' });
    Object.assign(user, req.body);
    writeData(data);
    res.json(user);
});

app.delete('/users/:id', (req, res) => {
    const data = readData();
    data.users = data.users.filter(u => u.id !== parseInt(req.params.id));
    writeData(data);
    res.json({ message: 'User deleted' });
});

// PRODUCTS CRUD
app.get('/products', (req, res) => {
    const data = readData();
    res.json(data.products);
});

app.get('/products/:id', (req, res) => {
    const data = readData();
    const product = data.products.find(p => p.id === parseInt(req.params.id));
    product ? res.json(product) : res.status(404).json({ error: 'Product not found' });
});

app.post('/products', (req, res) => {
    const data = readData();
    const newProduct = { id: Math.max(...data.products.map(p => p.id), 0) + 1, ...req.body };
    data.products.push(newProduct);
    writeData(data);
    res.status(201).json(newProduct);
});

app.put('/products/:id', (req, res) => {
    const data = readData();
    const product = data.products.find(p => p.id === parseInt(req.params.id));
    if (!product) return res.status(404).json({ error: 'Product not found' });
    Object.assign(product, req.body);
    writeData(data);
    res.json(product);
});

app.delete('/products/:id', (req, res) => {
    const data = readData();
    data.products = data.products.filter(p => p.id !== parseInt(req.params.id));
    writeData(data);
    res.json({ message: 'Product deleted' });
});

// ORDERS CRUD
app.get('/orders', (req, res) => {
    const data = readData();
    res.json(data.orders);
});

app.get('/orders/:id', (req, res) => {
    const data = readData();
    const order = data.orders.find(o => o.id === parseInt(req.params.id));
    order ? res.json(order) : res.status(404).json({ error: 'Order not found' });
});

app.post('/orders', (req, res) => {
    const data = readData();
    const newOrder = { id: Math.max(...data.orders.map(o => o.id), 0) + 1, ...req.body };
    data.orders.push(newOrder);
    writeData(data);
    res.status(201).json(newOrder);
});

app.put('/orders/:id', (req, res) => {
    const data = readData();
    const order = data.orders.find(o => o.id === parseInt(req.params.id));
    if (!order) return res.status(404).json({ error: 'Order not found' });
    Object.assign(order, req.body);
    writeData(data);
    res.json(order);
});

app.delete('/orders/:id', (req, res) => {
    const data = readData();
    data.orders = data.orders.filter(o => o.id !== parseInt(req.params.id));
    writeData(data);
    res.json({ message: 'Order deleted' });
});

module.exports = app;

// TESTS
describe('Order API Tests', () => {
    
    // USERS TESTS
    describe('Users Endpoints', () => {
        test('GET /users - should return all users', async () => {
            const res = await request(app).get('/users');
            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });

        test('GET /users/:id - should return a specific user', async () => {
            const res = await request(app).get('/users/1');
            expect(res.statusCode).toBe(200);
            expect(res.body.id).toBe(1);
            expect(res.body.name).toBe('John Doe');
        });

        test('GET /users/:id - should return 404 for non-existent user', async () => {
            const res = await request(app).get('/users/999');
            expect(res.statusCode).toBe(404);
            expect(res.body.error).toBe('User not found');
        });

        test('POST /users - should create a new user', async () => {
            const newUser = { name: 'Alice', email: 'alice@example.com' };
            const res = await request(app).post('/users').send(newUser);
            expect(res.statusCode).toBe(201);
            expect(res.body.name).toBe('Alice');
            expect(res.body.email).toBe('alice@example.com');
            expect(res.body.id).toBeDefined();
        });

        test('PUT /users/:id - should update a user', async () => {
            const updated = { name: 'John Updated' };
            const res = await request(app).put('/users/1').send(updated);
            expect(res.statusCode).toBe(200);
            expect(res.body.name).toBe('John Updated');
        });

        test('DELETE /users/:id - should delete a user', async () => {
            const res = await request(app).delete('/users/2');
            expect(res.statusCode).toBe(200);
            expect(res.body.message).toBe('User deleted');
        });
    });

    // PRODUCTS TESTS
    describe('Products Endpoints', () => {
        test('GET /products - should return all products', async () => {
            const res = await request(app).get('/products');
            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        test('GET /products/:id - should return a specific product', async () => {
            const res = await request(app).get('/products/1');
            expect(res.statusCode).toBe(200);
            expect(res.body.id).toBe(1);
            expect(res.body.name).toBe('Laptop');
        });

        test('POST /products - should create a new product', async () => {
            const newProduct = { name: 'Keyboard', price: 79.99, stock: 30 };
            const res = await request(app).post('/products').send(newProduct);
            expect(res.statusCode).toBe(201);
            expect(res.body.name).toBe('Keyboard');
        });

        test('PUT /products/:id - should update a product', async () => {
            const updated = { price: 1299.99 };
            const res = await request(app).put('/products/1').send(updated);
            expect(res.statusCode).toBe(200);
            expect(res.body.price).toBe(1299.99);
        });

        test('DELETE /products/:id - should delete a product', async () => {
            const res = await request(app).delete('/products/2');
            expect(res.statusCode).toBe(200);
        });
    });

    // ORDERS TESTS
    describe('Orders Endpoints', () => {
        test('GET /orders - should return all orders', async () => {
            const res = await request(app).get('/orders');
            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        test('GET /orders/:id - should return a specific order', async () => {
            const res = await request(app).get('/orders/1');
            expect(res.statusCode).toBe(200);
            expect(res.body.id).toBe(1);
        });

        test('POST /orders - should create a new order', async () => {
            const newOrder = { userId: 1, productId: 1, quantity: 3, status: 'pending' };
            const res = await request(app).post('/orders').send(newOrder);
            expect(res.statusCode).toBe(201);
            expect(res.body.quantity).toBe(3);
        });

        test('PUT /orders/:id - should update an order', async () => {
            const updated = { status: 'shipped' };
            const res = await request(app).put('/orders/1').send(updated);
            expect(res.statusCode).toBe(200);
            expect(res.body.status).toBe('shipped');
        });

        test('DELETE /orders/:id - should delete an order', async () => {
            const res = await request(app).delete('/orders/1');
            expect(res.statusCode).toBe(200);
        });
    });
});
