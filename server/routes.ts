
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import { kmeans } from "ml-kmeans";
import { PCA } from "ml-pca";
import { insertCustomerSchema } from "@shared/schema";

// --- SEEDING LOGIC ---
async function seedDatabase() {
  const existing = await storage.getAllCustomers();
  if (existing.length > 0) {
    console.log("Database already seeded.");
    return;
  }

  console.log("Seeding database from CSV...");
  const csvPath = path.join(process.cwd(), "attached_assets", "customer_churn_dataset-training-master_1770629318593.csv");
  
  if (!fs.existsSync(csvPath)) {
    console.error("CSV file not found at:", csvPath);
    return;
  }

  const parser = fs.createReadStream(csvPath).pipe(parse({
    columns: true,
    cast: true,
    skip_empty_lines: true,
    trim: true
  }));

  const rawData: any[] = [];
  for await (const record of parser) {
    rawData.push(record);
  }
  
  // Limit to 2000 records for performance if dataset is huge, or take all if reasonable
  // The dataset seems large (64k lines), let's take first 3000 for this visualization app to be snappy
  const dataToProcess = rawData.slice(0, 3000);

  // 1. Prepare data for ML (R, F, M, T)
  // Last Interaction (Recency), Usage Frequency (Frequency), Total Spend (Monetary), Tenure (Loyalty)
  const features = dataToProcess.map(row => [
    row['Last Interaction'] || 0,
    row['Usage Frequency'] || 0,
    row['Total Spend'] || 0,
    row['Tenure'] || 0
  ]);

  // 2. Standardization (Manual Z-Score)
  const means = features[0].map((_, colIndex) => features.reduce((sum, row) => sum + row[colIndex], 0) / features.length);
  const stds = features[0].map((_, colIndex) => {
    const variance = features.reduce((sum, row) => sum + Math.pow(row[colIndex] - means[colIndex], 2), 0) / features.length;
    return Math.sqrt(variance) || 1; // avoid divide by zero
  });

  const scaledFeatures = features.map(row => row.map((val, i) => (val - means[i]) / stds[i]));

  // 3. KMeans Clustering (k=3)
  const kResult = kmeans(scaledFeatures, 3, { initialization: 'kmeans++' });
  const clusters = kResult.clusters;
  const centroids = kResult.centroids;

  // 4. Heuristic Labeling
  // We need to identify which cluster ID corresponds to 'Active', 'At-Risk', 'Churned'
  // Strategy:
  // - Churned: High Recency (Last Interaction), Low Frequency
  // - Active: High Spend, High Tenure, Low Recency
  // - At-Risk: Low Spend, High Recency? Or just the middle ground.
  
  // Let's analyze centroids to map 0,1,2 -> Labels
  // Centroid format: [Recency(scaled), Frequency, Monetary, Tenure]
  
  const clusterProfiles = centroids.map((c, idx) => ({
    id: idx,
    recency: c[0],
    frequency: c[1],
    spend: c[2],
    tenure: c[3]
  }));

  // Sort by 'quality' (High Spend + High Freq - Recency)
  // Active should have highest score
  clusterProfiles.sort((a, b) => {
    const scoreA = a.spend + a.frequency - a.recency;
    const scoreB = b.spend + b.frequency - b.recency;
    return scoreB - scoreA; // Descending
  });

  const labelMap: Record<number, string> = {};
  labelMap[clusterProfiles[0].id] = 'Active';   // Best metrics
  labelMap[clusterProfiles[1].id] = 'At-Risk';  // Middle metrics
  labelMap[clusterProfiles[2].id] = 'Churned';  // Worst metrics

  // 5. PCA (2 Components)
  const pca = new PCA(scaledFeatures);
  const pcaResult = pca.predict(scaledFeatures, { nComponents: 2 });

  // 6. Merge and Save
  const customersToInsert = dataToProcess.map((row, idx) => {
    return {
      customerId: row.CustomerID,
      age: row.Age,
      gender: row.Gender,
      tenure: row.Tenure,
      usageFrequency: row['Usage Frequency'],
      supportCalls: row['Support Calls'],
      paymentDelay: row['Payment Delay'],
      subscriptionType: row['Subscription Type'],
      contractLength: row['Contract Length'],
      totalSpend: row['Total Spend'],
      lastInteraction: row['Last Interaction'],
      churn: row.Churn,
      cluster: clusters[idx],
      clusterLabel: labelMap[clusters[idx]],
      pca1: pcaResult.to2DArray()[idx][0],
      pca2: pcaResult.to2DArray()[idx][1],
    };
  });

  await storage.bulkCreateCustomers(customersToInsert);
  console.log(`Seeding complete. Inserted ${customersToInsert.length} customers.`);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed on startup (non-blocking, but for this demo we await to ensure data exists for first load)
  try {
    await seedDatabase();
  } catch (err) {
    console.error("Error seeding database:", err);
  }

  // === API ROUTES ===

  app.get(api.dashboard.stats.path, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  app.get(api.dashboard.features.path, async (req, res) => {
    const features = await storage.getClusterFeatureAverages();
    res.json(features);
  });

  app.get(api.dashboard.pca.path, async (req, res) => {
    const pcaData = await storage.getPCAData();
    res.json(pcaData);
  });

  app.get(api.customers.list.path, async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const cluster = req.query.cluster as string;
    const search = req.query.search as string;

    const result = await storage.getCustomers(page, limit, cluster, search);
    res.json({
        items: result.items,
        total: result.total,
        page,
        pageSize: limit
    });
  });

  return httpServer;
}
