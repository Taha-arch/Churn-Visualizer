
import { pgTable, text, serial, integer, boolean, real, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  tenure: integer("tenure").notNull(),
  usageFrequency: integer("usage_frequency").notNull(),
  supportCalls: integer("support_calls").notNull(),
  paymentDelay: integer("payment_delay").notNull(),
  subscriptionType: text("subscription_type").notNull(),
  contractLength: text("contract_length").notNull(),
  totalSpend: doublePrecision("total_spend").notNull(),
  lastInteraction: integer("last_interaction").notNull(),
  churn: integer("churn").notNull(), // 0 or 1 from CSV
  
  // Enriched ML fields
  cluster: integer("cluster"), // 0, 1, 2
  clusterLabel: text("cluster_label"), // 'Active', 'At-Risk', 'Churned'
  pca1: doublePrecision("pca1"),
  pca2: doublePrecision("pca2"),
});

// === SCHEMAS ===
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true });

// === EXPLICIT API TYPES ===
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

// Stats for the overview dashboard
export interface DashboardStats {
  totalCustomers: number;
  churnRate: number;
  averageSpend: number;
  clusters: {
    label: string;
    count: number;
    percentage: number;
    avgSpend: number;
    avgTenure: number;
    color: string;
  }[];
}

// Data for charts
export interface ClusterFeatureAvg {
  feature: string;
  Active: number;
  "At-Risk": number;
  Churned: number;
}

export interface PCADataPoint {
  id: number;
  x: number;
  y: number;
  cluster: string;
  fill: string;
  details: {
    customerId: number;
    age: number;
    spend: number;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
