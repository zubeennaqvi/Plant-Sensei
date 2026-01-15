import {
  type InsertGpsData, type GpsData,
  type InsertCropData, type CropData,
  type InsertStressResult, type StressResult,
  gpsData, cropData, stressResults
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // GPS Data
  createGpsData(data: InsertGpsData): Promise<GpsData>;
  getGpsData(id: number): Promise<GpsData | undefined>;

  // Crop Data
  createCropData(data: InsertCropData): Promise<CropData>;
  getCropData(plantName: string): Promise<CropData | undefined>;
  getAllCrops(): Promise<CropData[]>;

  // Stress Results
  createStressResult(data: InsertStressResult): Promise<StressResult>;
  getStressResult(id: number): Promise<StressResult | undefined>;
  getStressResultByGpsDataId(gpsDataId: number): Promise<StressResult | undefined>;
  getAllStressResults(): Promise<(StressResult & { plantName: string })[]>;
}

export class DatabaseStorage implements IStorage {
  // GPS Data
  async createGpsData(data: InsertGpsData): Promise<GpsData> {
    const [result] = await db.insert(gpsData).values(data).returning();
    return result;
  }

  async getGpsData(id: number): Promise<GpsData | undefined> {
    const [result] = await db.select().from(gpsData).where(eq(gpsData.id, id));
    return result;
  }

  // Crop Data
  async createCropData(data: InsertCropData): Promise<CropData> {
    const [result] = await db.insert(cropData).values(data).returning();
    return result;
  }

  async getCropData(plantName: string): Promise<CropData | undefined> {
    const [result] = await db.select().from(cropData).where(eq(cropData.plantName, plantName));
    return result;
  }

  async getAllCrops(): Promise<CropData[]> {
    return await db.select().from(cropData);
  }

  // Stress Results
  async createStressResult(data: InsertStressResult): Promise<StressResult> {
    const [result] = await db.insert(stressResults).values(data).returning();
    return result;
  }

  async getStressResult(id: number): Promise<StressResult | undefined> {
    const [result] = await db.select().from(stressResults).where(eq(stressResults.id, id));
    return result;
  }

  async getStressResultByGpsDataId(gpsDataId: number): Promise<StressResult | undefined> {
    const [result] = await db.select().from(stressResults).where(eq(stressResults.gpsDataId, gpsDataId));
    return result;
  }

  async getAllStressResults(): Promise<(StressResult & { plantName: string })[]> {
    // Join with gpsData to get plant name
    const results = await db.select({
      id: stressResults.id,
      gpsDataId: stressResults.gpsDataId,
      ndviValue: stressResults.ndviValue,
      stressLevel: stressResults.stressLevel,
      colorAnomaly: stressResults.colorAnomaly,
      nativeStatus: stressResults.nativeStatus,
      stageOfGrowth: stressResults.stageOfGrowth,
      recommendation: stressResults.recommendation,
      analyzedAt: stressResults.analyzedAt,
      plantName: gpsData.plantName
    })
    .from(stressResults)
    .innerJoin(gpsData, eq(stressResults.gpsDataId, gpsData.id))
    .orderBy(desc(stressResults.analyzedAt));
    
    return results;
  }
}

export const storage = new DatabaseStorage();
