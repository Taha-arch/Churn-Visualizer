
import { db } from "./db";
import { customers, type Customer, type InsertCustomer } from "@shared/schema";
import { eq, sql, and, like, desc } from "drizzle-orm";

export interface IStorage {
  // Data ingestion
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  bulkCreateCustomers(customers: InsertCustomer[]): Promise<void>;
  
  // Analytics
  getAllCustomers(): Promise<Customer[]>; // For internal calc if needed
  getCustomers(page: number, limit: number, cluster?: string, search?: string): Promise<{ items: Customer[], total: number }>;
  getDashboardStats(): Promise<any>;
  getClusterFeatureAverages(): Promise<any[]>;
  getPCAData(): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async bulkCreateCustomers(customerList: InsertCustomer[]): Promise<void> {
    // Insert in chunks to avoid query size limits
    const chunkSize = 1000;
    for (let i = 0; i < customerList.length; i += chunkSize) {
      await db.insert(customers).values(customerList.slice(i, i + chunkSize));
    }
  }

  async getAllCustomers(): Promise<Customer[]> {
    return await db.select().from(customers);
  }

  async getCustomers(page: number, limit: number, cluster?: string, search?: string) {
    const offset = (page - 1) * limit;
    
    let whereClause = undefined;
    const conditions = [];
    
    if (cluster) {
      conditions.push(eq(customers.clusterLabel, cluster));
    }
    
    if (search) {
        // Search by ID or subscription type (simple search)
        // Note: Casting ID to text for search
        conditions.push(sql`CAST(${customers.customerId} AS TEXT) LIKE ${`%${search}%`}`);
    }

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(customers)
      .where(whereClause);
      
    const items = await db
      .select()
      .from(customers)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(customers.id); // Stable sort

    return {
      items,
      total: Number(countResult.count),
    };
  }

  async getDashboardStats() {
    const allCustomers = await db.select().from(customers);
    const totalCustomers = allCustomers.length;
    
    if (totalCustomers === 0) return { totalCustomers: 0, churnRate: 0, averageSpend: 0, clusters: [] };

    const churnedCount = allCustomers.filter(c => c.churn === 1).length;
    const totalSpend = allCustomers.reduce((sum, c) => sum + c.totalSpend, 0);

    const clusters = ['Active', 'At-Risk', 'Churned'].map(label => {
      const clusterCustomers = allCustomers.filter(c => c.clusterLabel === label);
      const count = clusterCustomers.length;
      const spend = clusterCustomers.reduce((sum, c) => sum + c.totalSpend, 0);
      const tenure = clusterCustomers.reduce((sum, c) => sum + c.tenure, 0);
      
      let color = '#22c55e'; // Active
      if (label === 'At-Risk') color = '#f59e0b';
      if (label === 'Churned') color = '#ef4444';

      return {
        label,
        count,
        percentage: count / totalCustomers,
        avgSpend: count ? spend / count : 0,
        avgTenure: count ? tenure / count : 0,
        color
      };
    });

    return {
      totalCustomers,
      churnRate: churnedCount / totalCustomers,
      averageSpend: totalSpend / totalCustomers,
      clusters
    };
  }

  async getClusterFeatureAverages() {
    // Calculate averages for radar/bar charts
    const result = await db.execute(sql`
      SELECT 
        cluster_label,
        AVG(tenure) as avg_tenure,
        AVG(usage_frequency) as avg_frequency,
        AVG(total_spend) as avg_spend,
        AVG(last_interaction) as avg_recency
      FROM customers
      WHERE cluster_label IS NOT NULL
      GROUP BY cluster_label
    `);

    // Transform for frontend Recharts (array of objects per feature)
    const features = ['Recency', 'Frequency', 'Monetary', 'Tenure'];
    const mapKey = {
        'Recency': 'avg_recency',
        'Frequency': 'avg_frequency',
        'Monetary': 'avg_spend',
        'Tenure': 'avg_tenure'
    };

    return features.map(feature => {
        const row: any = { feature };
        result.rows.forEach((r: any) => {
            row[r.cluster_label] = Number(r[mapKey[feature as keyof typeof mapKey]]);
        });
        return row;
    });
  }

  async getPCAData() {
    return await db
      .select({
        id: customers.id,
        x: customers.pca1,
        y: customers.pca2,
        cluster: customers.clusterLabel,
        details: {
          customerId: customers.customerId,
          age: customers.age,
          spend: customers.totalSpend
        }
      })
      .from(customers)
      .where(sql`${customers.pca1} IS NOT NULL`)
      .limit(2000); // Limit for scatter plot performance
  }
}

export const storage = new DatabaseStorage();
