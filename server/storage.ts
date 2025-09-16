import { 
  users, type User, type InsertUser,
  farms, type Farm, type InsertFarm,
  weatherData, type WeatherData, type InsertWeatherData,
  soilHealth, type SoilHealth, type InsertSoilHealth,
  recommendations, type Recommendation, type InsertRecommendation,
  activityLogs, type ActivityLog, type InsertActivityLog,
  chatMessages, type ChatMessage, type InsertChatMessage
} from "@shared/schema";

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Farm methods
  getFarms(userId: number): Promise<Farm[]>;
  getFarm(id: number): Promise<Farm | undefined>;
  createFarm(farm: InsertFarm): Promise<Farm>;
  updateFarm(id: number, farmData: Partial<InsertFarm>): Promise<Farm | undefined>;

  // Weather methods
  getWeatherData(farmId: number): Promise<WeatherData | undefined>;
  createWeatherData(data: InsertWeatherData): Promise<WeatherData>;

  // Soil health methods
  getSoilHealth(farmId: number): Promise<SoilHealth | undefined>;
  createSoilHealth(data: InsertSoilHealth): Promise<SoilHealth>;

  // Recommendation methods
  getRecommendations(farmId: number): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  markRecommendationAsRead(id: number): Promise<Recommendation | undefined>;

  // Activity log methods
  getActivityLogs(farmId: number, limit?: number): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;

  // Chat message methods
  getChatMessages(userId: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  updateChatMessageResponse(id: number, response: string): Promise<ChatMessage | undefined>;
}

export class MemStorage implements IStorage {
  private usersMap: Map<number, User>;
  private farmsMap: Map<number, Farm>;
  private weatherDataMap: Map<number, WeatherData>;
  private soilHealthMap: Map<number, SoilHealth>;
  private recommendationsMap: Map<number, Recommendation>;
  private activityLogsMap: Map<number, ActivityLog>;
  private chatMessagesMap: Map<number, ChatMessage>;
  
  private currentUserId: number;
  private currentFarmId: number;
  private currentWeatherId: number;
  private currentSoilId: number;
  private currentRecommendationId: number;
  private currentActivityLogId: number;
  private currentChatMessageId: number;

  constructor() {
    this.usersMap = new Map();
    this.farmsMap = new Map();
    this.weatherDataMap = new Map();
    this.soilHealthMap = new Map();
    this.recommendationsMap = new Map();
    this.activityLogsMap = new Map();
    this.chatMessagesMap = new Map();
    
    this.currentUserId = 1;
    this.currentFarmId = 1;
    this.currentWeatherId = 1;
    this.currentSoilId = 1;
    this.currentRecommendationId = 1;
    this.currentActivityLogId = 1;
    this.currentChatMessageId = 1;

    // Create a demo user and farm for testing
    this.createUser({
      username: "demo",
      password: "password",
      displayName: "Ravi Kumar",
      farmName: "Tamil Nadu Farm",
      language: "english",
      location: "Tamil Nadu, India"
    });

    this.createFarm({
      userId: 1,
      name: "Tamil Nadu Farm",
      location: "Tamil Nadu, India",
      size: "10 acres",
      soilType: "Clay loam",
      crops: ["Tomatoes", "Chilies", "Okra"]
    });

    // Add sample weather data
    this.createWeatherData({
      farmId: 1,
      temperature: 32,
      feelsLike: 34,
      humidity: 68,
      pressure: 1012,
      windSpeed: 12,
      uvIndex: 6,
      condition: "Partly Cloudy",
      forecast: [
        { day: "Mon", condition: "cloudy", high: 33, low: 26 },
        { day: "Tue", condition: "rainy", high: 32, low: 25 },
        { day: "Wed", condition: "cloudy", high: 34, low: 27 },
        { day: "Thu", condition: "sunny", high: 35, low: 26 },
        { day: "Fri", condition: "sunny", high: 33, low: 25 },
        { day: "Sat", condition: "cloudy", high: 31, low: 24 },
        { day: "Sun", condition: "rainy", high: 30, low: 24 }
      ]
    });

    // Add sample soil health data
    this.createSoilHealth({
      farmId: 1,
      moistureLevel: 68,
      nutrientContent: 45,
      phLevel: 62
    });

    // Add sample recommendations
    this.createRecommendation({
      farmId: 1,
      type: "crop",
      content: "Based on the current weather forecast and soil conditions, it's optimal to plant Tomatoes, Chilies, and Okra this month. These crops will perform well with the expected rainfall pattern.",
      source: "AI",
      isRead: false
    });

    this.createRecommendation({
      farmId: 1,
      type: "irrigation",
      content: "Your crops need moderate irrigation today. The forecast shows no rain in the next 48 hours, and soil moisture is decreasing. Optimal watering time is early morning (6-8 AM).",
      source: "AI",
      isRead: false
    });

    this.createRecommendation({
      farmId: 1,
      type: "weather_alert",
      content: "Heat wave expected next week. Temperatures may reach 38-40°C. Consider adding shade for sensitive crops and increasing water supply. Plan for evening harvesting to minimize crop stress.",
      source: "system",
      isRead: false
    });

    // Add sample activity logs
    this.createActivityLog({
      farmId: 1,
      type: "irrigation",
      description: "Automated watering cycle completed successfully"
    });

    this.createActivityLog({
      farmId: 1,
      type: "weather_alert",
      description: "System detected upcoming heat wave for next week"
    });

    this.createActivityLog({
      farmId: 1,
      type: "recommendation",
      description: "AI suggested new crop rotations for next season"
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.usersMap.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.usersMap.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const timestamp = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: timestamp,
      farmName: insertUser.farmName || null,
      language: insertUser.language || null,
      location: insertUser.location || null
    };
    this.usersMap.set(id, user);
    return user;
  }

  // Farm methods
  async getFarms(userId: number): Promise<Farm[]> {
    return Array.from(this.farmsMap.values()).filter(
      (farm) => farm.userId === userId
    );
  }

  async getFarm(id: number): Promise<Farm | undefined> {
    return this.farmsMap.get(id);
  }

  async createFarm(insertFarm: InsertFarm): Promise<Farm> {
    const id = this.currentFarmId++;
    const timestamp = new Date();
    const farm: Farm = { 
      ...insertFarm, 
      id,
      createdAt: timestamp,
      size: insertFarm.size || null,
      soilType: insertFarm.soilType || null,
      crops: insertFarm.crops || null
    };
    this.farmsMap.set(id, farm);
    return farm;
  }
  
  async updateFarm(id: number, farmData: Partial<InsertFarm>): Promise<Farm | undefined> {
    const farm = this.farmsMap.get(id);
    if (farm) {
      const updatedFarm = {
        ...farm,
        ...farmData,
        // Make sure these fields aren't overwritten
        id: farm.id,
        createdAt: farm.createdAt
      };
      this.farmsMap.set(id, updatedFarm);
      return updatedFarm;
    }
    return undefined;
  }

  // Weather methods
  async getWeatherData(farmId: number): Promise<WeatherData | undefined> {
    const weatherEntries = Array.from(this.weatherDataMap.values()).filter(
      (data) => data.farmId === farmId
    );
    return weatherEntries.sort((a, b) => 
      (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
    )[0];
  }

  async createWeatherData(insertData: InsertWeatherData): Promise<WeatherData> {
    const id = this.currentWeatherId++;
    const timestamp = new Date();
    const data: WeatherData = {
      ...insertData,
      id,
      timestamp,
      temperature: insertData.temperature || null,
      feelsLike: insertData.feelsLike || null,
      humidity: insertData.humidity || null,
      pressure: insertData.pressure || null,
      windSpeed: insertData.windSpeed || null,
      uvIndex: insertData.uvIndex || null,
      condition: insertData.condition || null,
      forecast: insertData.forecast || null
    };
    this.weatherDataMap.set(id, data);
    return data;
  }

  // Soil health methods
  async getSoilHealth(farmId: number): Promise<SoilHealth | undefined> {
    const soilEntries = Array.from(this.soilHealthMap.values()).filter(
      (data) => data.farmId === farmId
    );
    return soilEntries.sort((a, b) => 
      (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
    )[0];
  }

  async createSoilHealth(insertData: InsertSoilHealth): Promise<SoilHealth> {
    const id = this.currentSoilId++;
    const timestamp = new Date();
    const data: SoilHealth = {
      ...insertData,
      id,
      timestamp,
      moistureLevel: insertData.moistureLevel || null,
      nutrientContent: insertData.nutrientContent || null,
      phLevel: insertData.phLevel || null
    };
    this.soilHealthMap.set(id, data);
    return data;
  }

  // Recommendation methods
  async getRecommendations(farmId: number): Promise<Recommendation[]> {
    return Array.from(this.recommendationsMap.values())
      .filter((rec) => rec.farmId === farmId)
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0));
  }

  async createRecommendation(insertRec: InsertRecommendation): Promise<Recommendation> {
    const id = this.currentRecommendationId++;
    const timestamp = new Date();
    const recommendation: Recommendation = {
      ...insertRec,
      id,
      timestamp,
      isRead: insertRec.isRead || false
    };
    this.recommendationsMap.set(id, recommendation);
    return recommendation;
  }

  async markRecommendationAsRead(id: number): Promise<Recommendation | undefined> {
    const recommendation = this.recommendationsMap.get(id);
    if (recommendation) {
      const updatedRecommendation = {
        ...recommendation,
        isRead: true
      };
      this.recommendationsMap.set(id, updatedRecommendation);
      return updatedRecommendation;
    }
    return undefined;
  }

  // Activity log methods
  async getActivityLogs(farmId: number, limit = 10): Promise<ActivityLog[]> {
    const logs = Array.from(this.activityLogsMap.values())
      .filter((log) => log.farmId === farmId)
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0));
    
    return logs.slice(0, limit);
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const id = this.currentActivityLogId++;
    const timestamp = new Date();
    const log: ActivityLog = {
      ...insertLog,
      id,
      timestamp
    };
    this.activityLogsMap.set(id, log);
    return log;
  }

  // Chat message methods
  async getChatMessages(userId: number): Promise<ChatMessage[]> {
    return Array.from(this.chatMessagesMap.values())
      .filter((msg) => msg.userId === userId)
      .sort((a, b) => (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0));
  }

  async createChatMessage(insertMsg: InsertChatMessage): Promise<ChatMessage> {
    const id = this.currentChatMessageId++;
    const timestamp = new Date();
    const message: ChatMessage = {
      ...insertMsg,
      id,
      timestamp,
      response: insertMsg.response || null
    };
    this.chatMessagesMap.set(id, message);
    return message;
  }

  async updateChatMessageResponse(id: number, response: string): Promise<ChatMessage | undefined> {
    const message = this.chatMessagesMap.get(id);
    if (message) {
      const updatedMessage = {
        ...message,
        response
      };
      this.chatMessagesMap.set(id, updatedMessage);
      return updatedMessage;
    }
    return undefined;
  }
}

export const storage = new MemStorage();
