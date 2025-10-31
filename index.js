const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

// Hardcoded user data (for demo)
const users = [
  { username: "user1", password: "password123" }
];

// Simple in-memory balance
let balance = 1000;

// JWT secret
const JWT_SECRET = "your_secret_key";

// JWT authentication middleware
function authenticateJWT(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
}

// Login route - receives username & password, returns JWT
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
  res.status(200).json({ token });
});

// Protected route: GET balance
app.get('/balance', authenticateJWT, (req, res) => {
  res.status(200).json({ balance });
});

// Protected route: POST deposit
app.post('/deposit', authenticateJWT, (req, res) => {
  const { amount } = req.body;
  if (!amount || typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ message: "Invalid deposit amount" });
  }
  balance += amount;
  res.status(200).json({
    message: `Deposited $${amount}`,
    newBalance: balance
  });
});

// Protected route: POST withdraw
app.post('/withdraw', authenticateJWT, (req, res) => {
  const { amount } = req.body;
  if (!amount || typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ message: "Invalid withdrawal amount" });
  }
  if (balance < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }
  balance -= amount;
  res.status(200).json({
    message: `Withdraw $${amount}`,
    newBalance: balance
  });
});

// Start the server
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
