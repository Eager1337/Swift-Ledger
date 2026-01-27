import { db } from "./db";
import {
  users, businesses, transactions, customers, reputation,
  type User, type InsertUser,
  type Business, type InsertBusiness,
  type Transaction, type InsertTransaction,
  type Customer, type InsertCustomer,
  type Reputation,
  type TransactionSummary
} from "@shared/schema";
import { eq, and, desc, sql, between } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserLogin(id: number): Promise<void>;

  // Business
  getBusiness(ownerId: number): Promise<Business | undefined>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: number, business: Partial<InsertBusiness>): Promise<Business>;

  // Transactions
  getTransactions(userId: number, filters?: { 
    type?: string, 
    limit?: number, 
    startDate?: Date, 
    endDate?: Date 
  }): Promise<Transaction[]>;
  getTransaction(id: number): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionSummary(userId: number): Promise<TransactionSummary>;

  // Customers
  getCustomers(userId: number, search?: string): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;

  // Reputation
  getReputation(userId: number): Promise<Reputation | undefined>;
  createReputation(userId: number): Promise<Reputation>;
}

export class DatabaseStorage implements IStorage {
  // User Operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    // Initialize reputation for new user
    await this.createReputation(user.id);
    return user;
  }

  async updateUserLogin(id: number): Promise<void> {
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, id));
  }

  // Business Operations
  async getBusiness(ownerId: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.ownerId, ownerId));
    return business;
  }

  async createBusiness(business: InsertBusiness): Promise<Business> {
    const [newBusiness] = await db.insert(businesses).values(business).returning();
    return newBusiness;
  }

  async updateBusiness(id: number, updates: Partial<InsertBusiness>): Promise<Business> {
    const [business] = await db.update(businesses).set(updates).where(eq(businesses.id, id)).returning();
    return business;
  }

  // Transaction Operations
  async getTransactions(userId: number, filters?: { 
    type?: string, 
    limit?: number, 
    startDate?: Date, 
    endDate?: Date 
  }): Promise<Transaction[]> {
    let query = db.select().from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.date));

    if (filters?.type) {
      query.where(and(eq(transactions.userId, userId), eq(transactions.type, filters.type)));
    }

    if (filters?.startDate && filters?.endDate) {
      query.where(and(
        eq(transactions.userId, userId), 
        between(transactions.date, filters.startDate, filters.endDate)
      ));
    }

    if (filters?.limit) {
      query.limit(filters.limit);
    }

    return await query;
  }

  async getTransaction(id: number): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  async getTransactionSummary(userId: number): Promise<TransactionSummary> {
    // This is a basic summary implementation. In production, consider using aggregation queries.
    const allTransactions = await db.select().from(transactions).where(eq(transactions.userId, userId));
    
    let totalSales = 0;
    let totalExpenses = 0;

    for (const t of allTransactions) {
      const amount = Number(t.amount);
      if (t.type === 'sale') totalSales += amount;
      if (t.type === 'expense') totalExpenses += amount;
    }

    return {
      totalSales,
      totalExpenses,
      netIncome: totalSales - totalExpenses,
      transactionCount: allTransactions.length
    };
  }

  // Customer Operations
  async getCustomers(userId: number, search?: string): Promise<Customer[]> {
    if (search) {
      // Simple search implementation
      return await db.select().from(customers)
        .where(and(
          eq(customers.userId, userId),
          sql`LOWER(${customers.name}) LIKE LOWER(${`%${search}%`})`
        ));
    }
    return await db.select().from(customers).where(eq(customers.userId, userId));
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  // Reputation Operations
  async getReputation(userId: number): Promise<Reputation | undefined> {
    const [rep] = await db.select().from(reputation).where(eq(reputation.userId, userId));
    return rep;
  }

  async createReputation(userId: number): Promise<Reputation> {
    const [rep] = await db.insert(reputation).values({ userId, score: 100 }).returning();
    return rep;
  }
}

export const storage = new DatabaseStorage();
