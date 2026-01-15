import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import { openai } from "./replit_integrations/image"; // Re-using openai client if needed

// Configure multer for memory storage (files kept in RAM)
const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed Crop Data (Process 3: Plant Characteristics)
  const seedCrops = async () => {
    const existing = await storage.getAllCrops();
    if (existing.length === 0) {
      await storage.createCropData({
        plantName: "Tomato",
        idealRed: 50,
        idealGreen: 180, // High green
        idealBlue: 60,
        nativeRegions: ["South America", "Global"],
        growthCycle: "Annual",
        seasonalPeriod: "Spring-Summer",
        characteristics: "Requires full sun, sensitive to frost."
      });
      await storage.createCropData({
        plantName: "Wheat",
        idealRed: 60,
        idealGreen: 160,
        idealBlue: 70,
        nativeRegions: ["Middle East", "Europe", "Global"],
        growthCycle: "Annual",
        seasonalPeriod: "Winter-Spring",
        characteristics: "Staple crop, highly adaptable."
      });
      console.log("Seeded crop data");
    }
  };
  seedCrops();

  // API: Analyze (Upload)
  app.post(api.analysis.upload.path, upload.single('image'), async (req, res) => {
    try {
      // 1. Process Input (Process 1: GPS & Data Capture)
      // Extract non-file fields from req.body
      const plantName = req.body.plantName || "Unknown";
      const latitude = parseFloat(req.body.latitude || "0");
      const longitude = parseFloat(req.body.longitude || "0");
      
      // Mock Weather API Call (using OpenWeatherMap logic simulation)
      const weatherData = {
        temperature: 25 + Math.random() * 5, // Random temp 25-30
        condition: Math.random() > 0.5 ? "Sunny" : "Cloudy",
        cloudCover: Math.floor(Math.random() * 100),
        humidity: Math.floor(Math.random() * 100)
      };

      // Store raw GPS data
      // For image, in a real app we'd upload to cloud storage. 
      // Here we'll just mock a URL or store base64 if small, but let's just say "uploaded_image.jpg"
      const gpsDataEntry = await storage.createGpsData({
        imageUrl: "https://placehold.co/600x400?text=Uploaded+Plant", // Placeholder for now
        plantName,
        latitude,
        longitude,
        weatherData
      });

      // 2. Process Image (Process 2 & 4: Image Processing & Logic)
      // In a real implementation:
      // - Load image from req.file.buffer using Jimp/Sharp
      // - Normalize (Night-to-Day)
      // - Calc Avg R, G, B
      // - Calc NDVI
      
      // Simulating Image Analysis results:
      const simulatedRed = 100;
      const simulatedGreen = 150; // A bit low?
      // NDVI Formula: (NIR - Red) / (NIR + Red) 
      // Or suggested simplified: (Green - Red) / (Green + Red)
      const ndvi = (simulatedGreen - simulatedRed) / (simulatedGreen + simulatedRed); // (50 / 250) = 0.2

      // 3. Context & Stress Logic (Process 3 & 4)
      const cropContext = await storage.getCropData(plantName);
      
      let stressLevel = "Healthy";
      let colorAnomaly = false;
      let recommendation = "Plant looks good!";

      if (cropContext) {
        // Compare colors (Process 4: Color Anomaly Check)
        const colorDiff = Math.abs(cropContext.idealGreen - simulatedGreen);
        if (colorDiff > 30) {
          colorAnomaly = true;
          recommendation = "Color deviation detected. Check for nutrient deficiency.";
        }
      }

      // Classify Stress based on NDVI
      if (ndvi < 0.2) {
        stressLevel = "High Stress";
        if (!colorAnomaly) recommendation = "Low vegetative index detected. Possible water stress.";
      } else if (ndvi < 0.4) {
        stressLevel = "Mild Stress";
      } else {
        stressLevel = "Healthy";
      }

      // Native Check (Process 3: Region Logic)
      // Simple mock: if lat/long is 0,0 maybe not native? 
      const isNative = true; // Assume true for MVP

      // 4. Store Results (Process 5)
      const stressResult = await storage.createStressResult({
        gpsDataId: gpsDataEntry.id,
        ndviValue: parseFloat(ndvi.toFixed(2)),
        stressLevel,
        colorAnomaly,
        nativeStatus: isNative,
        stageOfGrowth: cropContext?.growthCycle || "Unknown",
        recommendation
      });

      res.status(201).json({
        gpsData: gpsDataEntry,
        stressResult,
        cropContext,
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Analysis failed" });
    }
  });

  // API: Get Result
  app.get(api.analysis.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const stressResult = await storage.getStressResult(id);
    if (!stressResult) return res.status(404).json({ message: "Result not found" });
    
    const gpsDataEntry = await storage.getGpsData(stressResult.gpsDataId);
    if (!gpsDataEntry) return res.status(404).json({ message: "Data missing" });

    const cropContext = await storage.getCropData(gpsDataEntry.plantName);

    res.json({
      gpsData: gpsDataEntry,
      stressResult,
      cropContext
    });
  });

  // API: Dashboard Stats
  app.get(api.analysis.dashboard.path, async (req, res) => {
    const allResults = await storage.getAllStressResults();
    const totalAnalyzed = allResults.length;
    const healthyCount = allResults.filter(r => r.stressLevel === "Healthy").length;
    const stressedCount = totalAnalyzed - healthyCount;

    res.json({
      totalAnalyzed,
      healthyCount,
      stressedCount,
      recentResults: allResults.slice(0, 5) // Last 5
    });
  });

  // API: Crops List
  app.get(api.crops.list.path, async (req, res) => {
    const crops = await storage.getAllCrops();
    res.json(crops);
  });

  return httpServer;
}
