// ==============================
// FundsAudit Authentication Example
// ==============================

const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const app = express();

app.use(express.json());

// Simulated User Database
let users = [
  {
    id: 1,
    email: "user@example.com",
    passwordHash: "", 
    otp: null
  }
];


// 1. Register User (Hash Password)

app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  users.push({ id: users.length + 1, email, passwordHash, otp: null });
  res.json({ message: "User registered successfully!" });
});


// 2. Login with Email + Password

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: "User not found" });

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) return res.status(400).json({ error: "Invalid password" });

  // Generate JWT token
  const token = jwt.sign({ id: user.id, email: user.email }, "JWT_SECRET_KEY", { expiresIn: "15m" });
  res.json({ message: "Login successful!", token });
});


// 3. OTP Generation (Concept)

app.post("/send-otp", (req, res) => {
  const { email } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: "User not found" });

  // Simulate OTP
  const otp = Math.floor(100000 + Math.random() * 900000);
  user.otp = otp;

  console.log(`OTP for ${email}: ${otp}`); // In real app, send via SMS/email
  res.json({ message: "OTP sent!" });
});


// 4. OTP Verification

app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: "User not found" });

  if (parseInt(otp) === user.otp) {
    // Reset OTP
    user.otp = null;

    // Generate JWT token
    const token = jwt.sign({ id: user.id, email: user.email }, "JWT_SECRET_KEY", { expiresIn: "15m" });
    res.json({ message: "OTP verified!", token });
  } else {
    res.status(400).json({ error: "Invalid OTP" });
  }
});


// 5. Biometric Login (Conceptual)

// This is just a placeholder; actual implementation is device-specific
function biometricLogin(userId) {
  console.log(`Biometric login successful for user: ${userId}`);
  return jwt.sign({ id: userId }, "JWT_SECRET_KEY", { expiresIn: "15m" });
}


// 6. Protected Route Example

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, "JWT_SECRET_KEY", (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

app.get("/dashboard", authenticateToken, (req, res) => {
  res.json({ message: `Welcome user ${req.user.email} to your dashboard!` });
});


// Start Server

app.listen(3000, () => console.log("Auth server running on port 3000"));


