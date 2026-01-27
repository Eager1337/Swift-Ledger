import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phoneNumber: text("phone_number").notNull().unique(),
  password: text("password").notNull(), // Hashed
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  languagePreference: text("language_preference").default("en"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").references(() => users.id).notNull(),
  businessName: text("business_name").notNull(),
  paymentMethodsEnabled: jsonb("payment_methods_enabled").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  phoneNumber: text("phone_number"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  customerId: integer("customer_id").references(() => customers.id), // Optional link to customer
  type: text("type").notNull(), // 'sale' | 'expense'
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").notNull(), // 'cash', 'orange_money', 'afrimoney'
  date: timestamp("date").defaultNow(),
  synced: boolean("synced").default(true), // For offline sync tracking
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reputation = pgTable("reputation", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  score: integer("score").default(100),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ one, many }) => ({
  business: one(businesses, {
    fields: [users.id],
    references: [businesses.ownerId],
  }),
  transactions: many(transactions),
  customers: many(customers),
  reputation: one(reputation, {
    fields: [users.id],
    references: [reputation.userId],
  }),
}));

export const businessesRelations = relations(businesses, ({ one }) => ({
  owner: one(users, {
    fields: [businesses.ownerId],
    references: [users.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  customer: one(customers, {
    fields: [transactions.customerId],
    references: [customers.id],
  }),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  user: one(users, {
    fields: [customers.userId],
    references: [users.id],
  }),
  transactions: many(transactions),
}));

export const reputationRelations = relations(reputation, ({ one }) => ({
  user: one(users, {
    fields: [reputation.userId],
    references: [users.id],
  }),
}));

// === INSERT SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  lastLoginAt: true, 
  createdAt: true 
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({ 
  id: true, 
  createdAt: true 
});

export const insertCustomerSchema = createInsertSchema(customers).omit({ 
  id: true, 
  createdAt: true 
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({ 
  id: true, 
  createdAt: true,
  synced: true 
});

export const insertReputationSchema = createInsertSchema(reputation).omit({ 
  id: true, 
  lastUpdated: true 
});

// === EXPLICIT TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Reputation = typeof reputation.$inferSelect;

// Request Types
export type RegisterUserRequest = InsertUser;
export type LoginUserRequest = Pick<InsertUser, "phoneNumber" | "password">;
export type CreateBusinessRequest = Omit<InsertBusiness, "ownerId">; // Owner inferred from auth
export type CreateCustomerRequest = Omit<InsertCustomer, "userId">; // User inferred from auth
export type CreateTransactionRequest = Omit<InsertTransaction, "userId">; // User inferred from auth
export type UpdateTransactionRequest = Partial<CreateTransactionRequest>;

// Response Types
export type AuthResponse = {
  user: User;
  token: string;
};

export type TransactionSummary = {
  totalSales: number;
  totalExpenses: number;
  netIncome: number;
  transactionCount: number;
};
