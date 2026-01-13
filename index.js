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

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));