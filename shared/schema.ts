import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { InferSelectModel, InferInsertModel } from "drizzle-orm";

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  farmName: text("farm_name"),
  language: text("language").default("english"),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  displayName: true,
  farmName: true,
  language: true,
  location: true,
});

// Farm data schema
export const farms = pgTable("farms", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  size: text("size"),
  soilType: text("soil_type"),
  crops: text("crops").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFarmSchema = createInsertSchema(farms).pick({
  userId: true,
  name: true,
  location: true,
  size: true,
  soilType: true,
  crops: true,
});

// Weather data schema
export const weatherData = pgTable("weather_data", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").notNull(),
  temperature: integer("temperature"),
  feelsLike: integer("feels_like"),
  humidity: integer("humidity"),
  pressure: integer("pressure"),
  windSpeed: integer("wind_speed"),
  uvIndex: integer("uv_index"),
  condition: text("condition"),
  forecast: jsonb("forecast"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertWeatherSchema = createInsertSchema(weatherData).pick({
  farmId: true,
  temperature: true,
  feelsLike: true,
  humidity: true,
  pressure: true,
  windSpeed: true,
  uvIndex: true,
  condition: true,
  forecast: true,
});

// Soil health schema
export const soilHealth = pgTable("soil_health", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").notNull(),
  moistureLevel: integer("moisture_level"),
  nutrientContent: integer("nutrient_content"),
  phLevel: integer("ph_level"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertSoilHealthSchema = createInsertSchema(soilHealth).pick({
  farmId: true,
  moistureLevel: true,
  nutrientContent: true,
  phLevel: true,
});

// Recommendations schema
export const recommendations = pgTable("recommendations", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").notNull(),
  type: text("type").notNull(), // crop, irrigation, weather_alert
  content: text("content").notNull(),
  source: text("source").notNull(), // AI, system, manual
  isRead: boolean("is_read").default(false),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertRecommendationSchema = createInsertSchema(recommendations).pick({
  farmId: true,
  type: true,
  content: true,
  source: true,
  isRead: true,
});

// Activity log schema
export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  farmId: integer("farm_id").notNull(),
  type: text("type").notNull(), // irrigation, planting, harvesting, etc.
  description: text("description").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).pick({
  farmId: true,
  type: true,
  description: true,
});

// Chat messages schema
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  message: text("message").notNull(),
  response: text("response"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  userId: true,
  message: true,
  response: true,
});

// Export types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Farm = typeof farms.$inferSelect;
export type InsertFarm = z.infer<typeof insertFarmSchema>;

export type WeatherData = typeof weatherData.$inferSelect;
export type InsertWeatherData = z.infer<typeof insertWeatherSchema>;

export type SoilHealth = typeof soilHealth.$inferSelect;
export type InsertSoilHealth = z.infer<typeof insertSoilHealthSchema>;

export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
