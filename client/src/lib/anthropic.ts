import Anthropic from '@anthropic-ai/sdk';

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Analyze user query through Claude API
 * @param text The user's query
 * @param contextData Optional context data for the query
 * @returns Promise with the analysis result
 */
export async function analyzeQuery(text: string, contextData?: any): Promise<string> {
  try {
    let prompt = text;
    
    // If context data is provided, format it as part of the prompt
    if (contextData) {
      prompt = `I have the following agricultural data:
      
${JSON.stringify(contextData, null, 2)}

Based on this information, please analyze this query: ${text}`;
    }

    const message = await anthropic.messages.create({
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
      model: 'claude-3-7-sonnet-20250219',
    });

    return message.content[0].text as string;
  } catch (error) {
    console.error("Error analyzing query with Claude:", error);
    throw new Error("Failed to analyze query");
  }
}

/**
 * Generate farming recommendations based on land parameters and climate data
 * @param landData Farm and soil data
 * @param weatherData Current weather conditions
 * @returns Promise with detailed recommendations
 */
export async function generateRecommendations(landData: any, weatherData: any): Promise<string> {
  try {
    const systemPrompt = `You are an AI agricultural specialist. Analyze the provided farm data and 
    weather information to generate specific, actionable farming recommendations. Consider soil type, 
    pH levels, moisture, current crops, and seasonal conditions in your analysis.`;
    
    const combinedData = {
      farm: landData,
      weather: weatherData,
      timestamp: new Date().toISOString()
    };
    
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      system: systemPrompt,
      max_tokens: 1500,
      messages: [
        { 
          role: 'user', 
          content: `Please analyze this agricultural data and provide detailed recommendations:
          
${JSON.stringify(combinedData, null, 2)}

Provide recommendations in these areas:
1. Optimal crops for these conditions
2. Irrigation schedule and methods
3. Fertilization advice based on soil analysis
4. Disease and pest risk assessment based on current weather
5. Long-term soil health improvement strategies`
        }
      ],
    });

    return response.content[0].text as string;
  } catch (error) {
    console.error("Failed to generate recommendations with Claude:", error);
    throw new Error("Could not generate recommendations");
  }
}

/**
 * Analyze soil health based on provided parameters
 * @param soilData Soil parameter data
 * @returns Analysis and improvement recommendations for soil
 */
export async function analyzeSoilHealth(soilData: {
  soilType: string;
  moistureLevel: number;
  phLevel: number;
  nutrientContent?: number;
}): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1000,
      messages: [
        { 
          role: 'user', 
          content: `As an agricultural soil expert, analyze these soil parameters and provide detailed feedback:
          
Soil Type: ${soilData.soilType}
Moisture Level: ${soilData.moistureLevel}%
pH Level: ${soilData.phLevel}
${soilData.nutrientContent !== undefined ? `Nutrient Content: ${soilData.nutrientContent}%` : ''}

Please provide:
1. Overall soil health assessment
2. Optimal crops for this soil type and condition
3. Specific recommendations to improve soil health
4. How these soil conditions might affect water retention and irrigation needs
5. Potential nutrient deficiencies based on the soil type and pH`
        }
      ],
    });

    return response.content[0].text as string;
  } catch (error) {
    console.error("Failed to analyze soil health with Claude:", error);
    throw new Error("Could not analyze soil health data");
  }
}

/**
 * Create a machine-readable soil health report
 * @param soilData Soil parameter data
 * @returns Structured analysis with numeric scores and recommendations
 */
export async function getSoilHealthReport(soilData: any): Promise<any> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      system: `You're an agricultural soil analysis system. Analyze soil data and output a JSON object with these keys:
      - overallScore: number 0-100
      - waterRetention: number 0-100
      - nutrientAvailability: number 0-100
      - cropSuitability: array of strings (crop names)
      - improvementActions: array of strings (recommended actions)
      - limitations: array of strings (current limitations)`,
      max_tokens: 1024,
      messages: [
        { role: 'user', content: JSON.stringify(soilData) }
      ],
    });

    // Parse the JSON response
    const jsonMatch = (response.content[0].text as string).match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Could not parse soil health report response");
  } catch (error) {
    console.error("Failed to generate soil health report:", error);
    throw new Error("Could not generate soil health report");
  }
}

export default {
  analyzeQuery,
  generateRecommendations,
  analyzeSoilHealth,
  getSoilHealthReport
};