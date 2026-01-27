import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// JWT Secret - in production this must be in env vars
const JWT_SECRET = process.env.JWT_SECRET || "palm-ledger-secret-key-change-this";

function generateToken(user: any) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

// Middleware to verify JWT
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) return res.status(401).json({ message: "Unauthorized" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(401).json({ message: "Invalid or expired token" });
    (req as any).user = user;
    next();
  });
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === AUTH ROUTES ===

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      
      const existingUser = await storage.getUserByPhone(input.phoneNumber);
      if (existingUser) {
        return res.status(409).json({ message: "Phone number already registered" });
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);
      const user = await storage.createUser({ ...input, password: hashedPassword });
      const token = generateToken(user);

      res.status(201).json({ user, token });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const { phoneNumber, password } = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByPhone(phoneNumber);

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      await storage.updateUserLogin(user.id);
      const token = generateToken(user);
      
      res.status(200).json({ user, token });
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    // Stateless JWT - client just deletes token
    res.status(200).json({ message: "Logged out successfully" });
  });

  app.get(api.auth.me.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const user = await storage.getUser(userId);
    if (!user) return res.status(401).json({ message: "User not found" });
    res.json(user);
  });

  // === DATA ROUTES (PROTECTED) ===

  // Transactions
  app.get(api.transactions.list.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const filters = {
      type: req.query.type as string,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
    };
    const transactions = await storage.getTransactions(userId, filters);
    res.json(transactions);
  });

  app.post(api.transactions.create.path, authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      // Force amount to be a string or number that fits the schema
      const body = { ...req.body, amount: String(req.body.amount) }; 
      const input = api.transactions.create.input.parse(body);
      
      const transaction = await storage.createTransaction({ ...input, userId, synced: true });
      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Failed to create transaction" });
      }
    }
  });

  app.get(api.transactions.summary.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const summary = await storage.getTransactionSummary(userId);
    res.json(summary);
  });

  app.get(api.transactions.get.path, authenticateToken, async (req, res) => {
    const id = Number(req.params.id);
    const transaction = await storage.getTransaction(id);
    if (!transaction || transaction.userId !== (req as any).user.id) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    res.json(transaction);
  });

  // Customers
  app.get(api.customers.list.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const search = req.query.search as string;
    const customers = await storage.getCustomers(userId, search);
    res.json(customers);
  });

  app.post(api.customers.create.path, authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const input = api.customers.create.input.parse(req.body);
      const customer = await storage.createCustomer({ ...input, userId });
      res.status(201).json(customer);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Business
  app.get(api.business.get.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const business = await storage.getBusiness(userId);
    if (!business) return res.status(404).json({ message: "Business profile not found" });
    res.json(business);
  });

  app.post(api.business.create.path, authenticateToken, async (req, res) => {
    try {
      const userId = (req as any).user.id;
      const input = api.business.create.input.parse(req.body);
      const business = await storage.createBusiness({ ...input, ownerId: userId });
      res.status(201).json(business);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Reputation
  app.get(api.reputation.get.path, authenticateToken, async (req, res) => {
    const userId = (req as any).user.id;
    const reputation = await storage.getReputation(userId);
    res.json(reputation || { score: 100 });
  });

  // === SEED DATA ===
  const existingUsers = await storage.getUserByPhone("23277000000");
  if (!existingUsers) {
    console.log("Seeding database...");
    
    // Create Demo User
    const hashedPassword = await bcrypt.hash("password123", 10);
    const demoUser = await storage.createUser({
      fullName: "Demo Merchant",
      phoneNumber: "23277000000",
      password: hashedPassword,
      role: "user",
      languagePreference: "en"
    });

    // Create Business Profile
    await storage.createBusiness({
      ownerId: demoUser.id,
      businessName: "Freetown Electronics",
      paymentMethodsEnabled: ["cash", "orange_money"]
    });

    // Create Customers
    const customer1 = await storage.createCustomer({
      userId: demoUser.id,
      name: "Ibrahim Kamara",
      phoneNumber: "23277111111"
    });
    
    const customer2 = await storage.createCustomer({
      userId: demoUser.id,
      name: "Fatmata Sesay",
      phoneNumber: "23277222222"
    });

    // Create Transactions
    // Sale 1
    await storage.createTransaction({
      userId: demoUser.id,
      customerId: customer1.id,
      type: "sale",
      amount: "1500.00",
      paymentMethod: "cash",
      description: "Sold Samsung Phone Charger",
      date: new Date(Date.now() - 86400000 * 2), // 2 days ago
      synced: true
    });

    // Sale 2
    await storage.createTransaction({
      userId: demoUser.id,
      customerId: customer2.id,
      type: "sale",
      amount: "5000.00",
      paymentMethod: "orange_money",
      description: "Bluetooth Speaker",
      date: new Date(Date.now() - 86400000), // 1 day ago
      synced: true
    });

    // Expense
    await storage.createTransaction({
      userId: demoUser.id,
      type: "expense",
      amount: "200.00",
      paymentMethod: "cash",
      description: "Shop Cleaning",
      date: new Date(),
      synced: true
    });

    console.log("Database seeded successfully!");
  }
  
  return httpServer;
}
