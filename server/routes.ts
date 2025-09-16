import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import {
  insertUserSchema,
  insertFarmSchema,
  insertWeatherSchema,
  insertSoilHealthSchema,
  insertRecommendationSchema,
  insertActivityLogSchema,
  insertChatMessageSchema,
  type InsertFarm,
} from "@shared/schema";
import fetch from "node-fetch";
import Anthropic from "@anthropic-ai/sdk";

// Gemini API setup
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyBIh5FwowFFImJEMSkVnnX07H0jfTd1QOc";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent";

// Anthropic API setup
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const ANTHROPIC_MODEL = "claude-3-7-sonnet-20250219";

// OpenMeteo API URL
const OPEN_METEO_API_URL = "https://api.open-meteo.com/v1/forecast";

export async function registerRoutes(app: Express): Promise<Server> {
  // API prefix
  const apiPrefix = "/api";

  // Get current user
  app.get(`${apiPrefix}/user`, async (req, res) => {
    // For demo purposes, return the demo user
    const user = await storage.getUser(1);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  });

  // Get user's farms
  app.get(`${apiPrefix}/farms`, async (req, res) => {
    const userId = 1; // For demo purposes
    const farms = await storage.getFarms(userId);
    res.json(farms);
  });

  // Get farm by ID
  app.get(`${apiPrefix}/farms/:id`, async (req, res) => {
    const farmId = parseInt(req.params.id);
    const farm = await storage.getFarm(farmId);
    
    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }
    
    res.json(farm);
  });
  
  // Update farm information
  app.patch(`${apiPrefix}/farms/:id`, async (req, res) => {
    try {
      const farmId = parseInt(req.params.id);
      const farm = await storage.getFarm(farmId);
      
      if (!farm) {
        return res.status(404).json({ message: "Farm not found" });
      }
      
      // Extract only the properties we allow to be updated
      const { name, location, soilType, size, crops } = req.body;
      
      const farmData: Partial<InsertFarm> = {};
      if (name !== undefined) farmData.name = name;
      if (location !== undefined) farmData.location = location;
      if (soilType !== undefined) farmData.soilType = soilType;
      if (size !== undefined) farmData.size = size;
      if (crops !== undefined) farmData.crops = crops;
      
      const updatedFarm = await storage.updateFarm(farmId, farmData);
      
      // Create activity log
      await storage.createActivityLog({
        farmId,
        type: "farm",
        description: "Updated farm information"
      });
      
      res.json(updatedFarm);
    } catch (error) {
      console.error("Error updating farm:", error);
      res.status(500).json({ message: "Failed to update farm" });
    }
  });

  // Get weather data for a farm
  app.get(`${apiPrefix}/weather/:farmId`, async (req, res) => {
    const farmId = parseInt(req.params.farmId);
    const weatherData = await storage.getWeatherData(farmId);
    
    if (!weatherData) {
      return res.status(404).json({ message: "Weather data not found" });
    }
    
    res.json(weatherData);
  });

  // Fetch real-time weather data from OpenMeteo
  app.get(`${apiPrefix}/weather/fetch/:location`, async (req, res) => {
    const { location } = req.params;
    
    try {
      // Get latitude and longitude from location parameter (format: lat,long)
      const [latitude, longitude] = location.split(',').map(Number);
      
      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ message: "Invalid location format. Use 'latitude,longitude'" });
      }
      
      const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        current: "temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,weather_code,uv_index",
        daily: "temperature_2m_max,temperature_2m_min,weather_code",
        timezone: "auto",
        forecast_days: "7"
      });
      
      const response = await fetch(`${OPEN_METEO_API_URL}?${params}`);
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error("Error fetching weather data:", error);
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  // Get soil health for a farm
  app.get(`${apiPrefix}/soil-health/:farmId`, async (req, res) => {
    const farmId = parseInt(req.params.farmId);
    const soilHealth = await storage.getSoilHealth(farmId);
    
    if (!soilHealth) {
      return res.status(404).json({ message: "Soil health data not found" });
    }
    
    res.json(soilHealth);
  });
  
  // Create or update soil health data
  app.post(`${apiPrefix}/soil-health`, async (req, res) => {
    try {
      const soilHealthData = insertSoilHealthSchema.parse(req.body);
      const soilHealth = await storage.createSoilHealth(soilHealthData);
      
      // Create activity log
      await storage.createActivityLog({
        farmId: soilHealth.farmId,
        type: "soil",
        description: "Updated soil health data"
      });
      
      res.status(201).json(soilHealth);
    } catch (error) {
      console.error("Error creating soil health data:", error);
      res.status(400).json({ message: "Invalid soil health data" });
    }
  });

  // Get recommendations for a farm
  app.get(`${apiPrefix}/recommendations/:farmId`, async (req, res) => {
    const farmId = parseInt(req.params.farmId);
    const recommendations = await storage.getRecommendations(farmId);
    res.json(recommendations);
  });

  // Mark recommendation as read
  app.patch(`${apiPrefix}/recommendations/:id/read`, async (req, res) => {
    const id = parseInt(req.params.id);
    const updatedRecommendation = await storage.markRecommendationAsRead(id);
    
    if (!updatedRecommendation) {
      return res.status(404).json({ message: "Recommendation not found" });
    }
    
    res.json(updatedRecommendation);
  });

  // Get activity logs for a farm
  app.get(`${apiPrefix}/activity-logs/:farmId`, async (req, res) => {
    const farmId = parseInt(req.params.farmId);
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const activityLogs = await storage.getActivityLogs(farmId, limit);
    res.json(activityLogs);
  });

  // Get chat messages for a user
  app.get(`${apiPrefix}/chat-messages/:userId`, async (req, res) => {
    const userId = parseInt(req.params.userId);
    const chatMessages = await storage.getChatMessages(userId);
    res.json(chatMessages);
  });

  // Create a new chat message
  app.post(`${apiPrefix}/chat-messages`, async (req, res) => {
    try {
      const chatMessageData = insertChatMessageSchema.parse(req.body);
      const message = await storage.createChatMessage(chatMessageData);
      
      // Get user's farm for context
      const farms = await storage.getFarms(message.userId);
      const farm = farms[0]; // Assume user has at least one farm
      
      // Get weather data for context
      const weatherData = await storage.getWeatherData(farm.id);
      
      // Get soil health data for context
      const soilHealth = await storage.getSoilHealth(farm.id);
      
      // Create context for Gemini prompt
      const context = {
        userMessage: message.message,
        farm: farm,
        weather: weatherData,
        soil: soilHealth,
        language: (await storage.getUser(message.userId))?.language || "english"
      };
      
      // Generate AI response using Gemini
      try {
        const apiResponse = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: generateGeminiPrompt(context)
              }]
            }]
          })
        });
        
        const responseData = await apiResponse.json() as any;
        const aiResponse = responseData.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response at this time.";
        
        // Update message with AI response
        const updatedMessage = await storage.updateChatMessageResponse(message.id, aiResponse);
        res.json(updatedMessage);
      } catch (error) {
        console.error("Error calling Gemini API:", error);
        const fallbackResponse = "I'm sorry, I'm having trouble connecting to my AI services. Please try again later.";
        const updatedMessage = await storage.updateChatMessageResponse(message.id, fallbackResponse);
        res.json(updatedMessage);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Generate AI recommendations based on farm data
  // Generate recommendations based on farm ID (path parameter) or full input data (body)
  app.post(`${apiPrefix}/generate-recommendations/:farmId?`, async (req, res) => {
    let farmId: number;
    let manualInput = false;
    let manualSoilType: string | undefined;
    let manualMoistureLevel: number | undefined;
    let manualPhLevel: number | undefined;
    let manualCropType: string | undefined;
    let manualLandSize: string | undefined;
    
    // Check if this is a request with manual input data
    if (req.body && req.body.manualInput) {
      farmId = parseInt(req.body.farmId as string);
      manualInput = true;
      manualSoilType = req.body.soilType;
      manualMoistureLevel = req.body.moistureLevel !== undefined ? parseFloat(req.body.moistureLevel) : undefined;
      manualPhLevel = req.body.phLevel !== undefined ? parseFloat(req.body.phLevel) : undefined;
      manualCropType = req.body.cropType;
      manualLandSize = req.body.landSize;
    } else {
      // Traditional path-based farm ID
      farmId = parseInt(req.params.farmId!);
    }
    
    // Get farm data
    const farm = await storage.getFarm(farmId);
    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }
    
    // Get weather data
    const weatherData = await storage.getWeatherData(farmId);
    
    // Get soil health data
    const soilHealth = await storage.getSoilHealth(farmId);
    
    // Create context for Gemini prompt, incorporating manual inputs if provided
    const context = {
      farm: {
        ...farm,
        soilType: manualSoilType || farm.soilType,
        size: manualLandSize || farm.size,
        crops: manualCropType ? [manualCropType] : farm.crops
      },
      weather: weatherData,
      soil: {
        ...soilHealth,
        moistureLevel: manualMoistureLevel !== undefined ? manualMoistureLevel : soilHealth?.moistureLevel,
        phLevel: manualPhLevel !== undefined ? manualPhLevel : soilHealth?.phLevel
      },
      manualInput
    };
    
    try {
      // Generate crop recommendations with enhanced prompt for manual input
      let cropRecommendationPrompt;
      
      if (manualInput) {
        cropRecommendationPrompt = `Based on this farm data: ${JSON.stringify(context)}, provide detailed crop recommendations. 
        This data includes MANUALLY INPUT soil and land parameters, so prioritize these over general recommendations.
        
        Pay special attention to:
        - Soil type: ${manualSoilType || 'Not specified'}
        - Soil moisture: ${manualMoistureLevel !== undefined ? `${manualMoistureLevel}%` : 'Not specified'}
        - Soil pH: ${manualPhLevel !== undefined ? manualPhLevel : 'Not specified'}
        ${manualCropType ? `- Current/desired crop: ${manualCropType}` : ''}
        
        Suggest 3-5 crops that would grow well under these specific conditions, explaining why they're suitable for this exact soil type and pH level.
        If a specific crop was mentioned, evaluate its suitability and suggest alternatives if needed.
        Consider the current weather forecast, soil conditions, and season. Format your response as a detailed paragraph without bullet points or lists.`;
      } else {
        cropRecommendationPrompt = `Based on this farm data: ${JSON.stringify(context)}, provide specific crop recommendations. 
        Suggest 3-5 crops that would grow well under these conditions. 
        Consider the current weather forecast, soil conditions, and season. Format your response as a single paragraph without bullet points or lists.`;
      }
      
      const cropResponse = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: cropRecommendationPrompt
            }]
          }]
        })
      });
      
      const cropResponseData = await cropResponse.json() as any;
      const cropRecommendation = cropResponseData.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate crop recommendations at this time.";
      
      // Generate irrigation recommendations with enhanced prompt for manual input
      let irrigationRecommendationPrompt;
      
      if (manualInput) {
        irrigationRecommendationPrompt = `Based on this farm data: ${JSON.stringify(context)}, provide specific irrigation advice.
        This data includes MANUALLY INPUT soil moisture level of ${manualMoistureLevel !== undefined ? `${manualMoistureLevel}%` : 'unknown'} and soil type of ${manualSoilType || 'unknown'}.
        
        Create a tailored irrigation schedule that considers:
        - The specific soil type and its water retention properties
        - The current moisture level as manually measured
        - Current weather forecast and expected precipitation
        
        Provide detailed watering recommendations including frequency, amount, and best practices for the specific soil type mentioned.
        Format your response as a detailed paragraph without bullet points or lists.`;
      } else {
        irrigationRecommendationPrompt = `Based on this farm data: ${JSON.stringify(context)}, provide specific irrigation advice. 
        Consider the current weather forecast, soil moisture levels, and crop water requirements. 
        Format your response as a single paragraph without bullet points or lists.`;
      }
      
      const irrigationResponse = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: irrigationRecommendationPrompt
            }]
          }]
        })
      });
      
      const irrigationResponseData = await irrigationResponse.json() as any;
      const irrigationRecommendation = irrigationResponseData.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate irrigation recommendations at this time.";
      
      // Check for weather alerts
      let weatherAlert = null;
      if (weatherData) {
        const weatherAlertPrompt = `Based on this weather forecast: ${JSON.stringify(weatherData)}, identify any potential weather risks or alerts that a farmer should be aware of. Only mention significant concerns like extreme heat, frost, heavy rain, or drought. If there are no concerns, say "No significant weather alerts at this time." Format your response as a single paragraph without bullet points or lists.`;
        
        const weatherAlertResponse = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: weatherAlertPrompt
              }]
            }]
          })
        });
        
        const weatherAlertResponseData = await weatherAlertResponse.json() as any;
        weatherAlert = weatherAlertResponseData.candidates?.[0]?.content?.parts?.[0]?.text || "No significant weather alerts at this time.";
      }
      
      // Store recommendations
      const recommendations = [];
      
      const cropRec = await storage.createRecommendation({
        farmId,
        type: "crop",
        content: cropRecommendation,
        source: "AI",
        isRead: false
      });
      recommendations.push(cropRec);
      
      const irrigationRec = await storage.createRecommendation({
        farmId,
        type: "irrigation",
        content: irrigationRecommendation,
        source: "AI",
        isRead: false
      });
      recommendations.push(irrigationRec);
      
      if (weatherAlert && !weatherAlert.includes("No significant weather alerts")) {
        const weatherRec = await storage.createRecommendation({
          farmId,
          type: "weather_alert",
          content: weatherAlert,
          source: "AI",
          isRead: false
        });
        recommendations.push(weatherRec);
      }
      
      // Create activity log with more descriptive message for manual input
      await storage.createActivityLog({
        farmId,
        type: "recommendation",
        description: manualInput 
          ? "Generated AI-powered recommendations from manual land input data" 
          : "Generated new AI-powered recommendations"
      });
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });
  
  // Analyze soil health data with Anthropic (Claude AI)
  app.post(`${apiPrefix}/analyze-soil`, async (req, res) => {
    // Check if API key is available
    if (!ANTHROPIC_API_KEY) {
      return res.status(400).json({ message: "ANTHROPIC_API_KEY not configured" });
    }
    
    try {
      const { soilType, moistureLevel, phLevel, nutrientContent, farmId } = req.body;
      
      if (!soilType || moistureLevel === undefined || phLevel === undefined) {
        return res.status(400).json({ message: "Missing required soil parameters" });
      }
      
      // Initialize Anthropic client
      const anthropic = new Anthropic({
        apiKey: ANTHROPIC_API_KEY
      });
      
      // Create analysis query
      const response = await anthropic.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: 1000,
        messages: [
          { 
            role: 'user', 
            content: `As an agricultural soil expert, analyze these soil parameters and provide detailed feedback:
            
Soil Type: ${soilType}
Moisture Level: ${moistureLevel}%
pH Level: ${phLevel}
${nutrientContent !== undefined ? `Nutrient Content: ${nutrientContent}%` : ''}

Please provide:
1. Overall soil health assessment
2. Optimal crops for this soil type and condition
3. Specific recommendations to improve soil health
4. How these soil conditions might affect water retention and irrigation needs
5. Potential nutrient deficiencies based on the soil type and pH`
          }
        ],
      });
      
      // Extract the analysis from the response
      const analysisBlock = response.content.find(block => block.type === 'text');
      const analysis = analysisBlock ? (analysisBlock as any).text : 'Analysis could not be generated';
      
      // Record activity if farmId provided
      if (farmId) {
        await storage.createActivityLog({
          farmId: parseInt(farmId),
          type: "analysis",
          description: "Analyzed soil health with advanced AI"
        });
      }
      
      // Return the analysis
      res.json({ 
        analysis,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error analyzing soil health with Anthropic:", error);
      res.status(500).json({ message: "Failed to analyze soil health" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to generate Gemini prompt based on context
function generateGeminiPrompt(context: any): string {
  const { userMessage, farm, weather, soil, language } = context;
  
  // Determine if we need to respond in Tamil
  const respondInTamil = language === "tamil";
  
  let prompt = `You are an AI-powered Smart Farming Assistant specializing in agriculture. Your role is to provide helpful farming advice based on weather conditions, soil health, and farming best practices.

Context about the farm:
- Farm Name: ${farm?.name || "Unknown"}
- Location: ${farm?.location || "Unknown"}
- Soil Type: ${farm?.soilType || "Unknown"}
- Current Crops: ${farm?.crops?.join(", ") || "Unknown"}

Current Weather Conditions:
- Temperature: ${weather?.temperature || "Unknown"}°C (Feels like: ${weather?.feelsLike || "Unknown"}°C)
- Humidity: ${weather?.humidity || "Unknown"}%
- Wind Speed: ${weather?.windSpeed || "Unknown"} km/h
- Condition: ${weather?.condition || "Unknown"}

Soil Health:
- Moisture Level: ${soil?.moistureLevel || "Unknown"}%
- Nutrient Content: ${soil?.nutrientContent || "Unknown"}%
- pH Level: ${soil?.phLevel ? soil.phLevel / 10 : "Unknown"}

User Query: "${userMessage}"

${respondInTamil 
  ? "IMPORTANT: The user speaks Tamil. First provide your answer in English and then translate it to Tamil. Both responses should be complete and helpful, not abbreviated."
  : "Provide your answer in English."}

Keep your response helpful, practical, and focused on agriculture. Provide specific advice that considers the current weather and soil conditions. If you're not sure about something, acknowledge that limitation rather than making up information.`;

  return prompt;
}
