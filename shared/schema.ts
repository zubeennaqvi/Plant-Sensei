import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Process 1: GPS & Data Capture
export const gpsData = pgTable("gps_data", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  plantName: text("plant_name").notNull(),
  capturedAt: timestamp("captured_at").defaultNow(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  weatherData: jsonb("weather_data").$type<{
    temperature: number;
    condition: string;
    cloudCover: number;
    humidity: number;
  }>(),
});

// Process 3: Plant Characteristics & Context
export const cropData = pgTable("crop_data", {
  id: serial("id").primaryKey(),
  plantName: text("plant_name").notNull().unique(),
  idealRed: integer("ideal_red").notNull(),   // Reference RGB
  idealGreen: integer("ideal_green").notNull(),
  idealBlue: integer("ideal_blue").notNull(),
  nativeRegions: jsonb("native_regions").$type<string[]>(), // List of regions
  growthCycle: text("growth_cycle").notNull(), // e.g., "Annual", "Perennial"
  seasonalPeriod: text("seasonal_period").notNull(), // e.g., "Spring-Summer"
  characteristics: text("characteristics"),
});

// Process 4 & 5: Stress Results & Dashboard
export const stressResults = pgTable("stress_results", {
  id: serial("id").primaryKey(),
  gpsDataId: integer("gps_data_id").references(() => gpsData.id).notNull(),
  ndviValue: doublePrecision("ndvi_value").notNull(),
  stressLevel: text("stress_level").notNull(), // "Healthy", "Mild Stress", "High Stress"
  colorAnomaly: boolean("color_anomaly").default(false),
  nativeStatus: boolean("native_status").default(true), // Is it native to the location?
  stageOfGrowth: text("stage_of_growth"),
  recommendation: text("recommendation"), // AI generated or logic based
  analyzedAt: timestamp("analyzed_at").defaultNow(),
});

// Schemas
export const insertGpsDataSchema = createInsertSchema(gpsData).omit({ id: true, capturedAt: true });
export const insertCropDataSchema = createInsertSchema(cropData).omit({ id: true });
export const insertStressResultSchema = createInsertSchema(stressResults).omit({ id: true, analyzedAt: true });

// Types
export type GpsData = typeof gpsData.$inferSelect;
export type InsertGpsData = z.infer<typeof insertGpsDataSchema>;
export type CropData = typeof cropData.$inferSelect;
export type InsertCropData = z.infer<typeof insertCropDataSchema>;
export type StressResult = typeof stressResults.$inferSelect;
export type InsertStressResult = z.infer<typeof insertStressResultSchema>;

// API Request Types
export const analyzeImageSchema = z.object({
  plantName: z.string(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  image: z.any() // Handled via FormData/Multer usually, but here we might pass base64 or URL if already uploaded
});

export type AnalyzeImageRequest = z.infer<typeof analyzeImageSchema>;

export type AnalysisResponse = {
  gpsData: GpsData;
  stressResult: StressResult;
  cropContext: CropData | null;
  weather: any;
};
