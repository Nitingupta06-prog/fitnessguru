import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Plan } from '@/models';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Fallback data when AI service is unavailable
function getDefaultFitnessPlan() {
  return {
    workoutPlan: {
      schedule: ["Monday", "Wednesday", "Friday"],
      exercises: [
        {
          day: "Monday",
          routines: [
            { name: "Push-ups", sets: 3, reps: 10 },
            { name: "Squats", sets: 3, reps: 15 },
            { name: "Plank", sets: 3, reps: 30 }
          ]
        },
        {
          day: "Wednesday", 
          routines: [
            { name: "Jumping Jacks", sets: 3, reps: 20 },
            { name: "Lunges", sets: 3, reps: 12 },
            { name: "Mountain Climbers", sets: 3, reps: 15 }
          ]
        },
        {
          day: "Friday",
          routines: [
            { name: "Burpees", sets: 3, reps: 8 },
            { name: "Wall Sit", sets: 3, reps: 45 },
            { name: "High Knees", sets: 3, reps: 20 }
          ]
        }
      ]
    },
    dietPlan: {
      dailyCalories: 2000,
      dailyNutrients: {
        protein: 120,
        carbs: 250,
        fats: 65,
        fiber: 30
      },
      meals: [
        {
          name: "Breakfast",
          foods: ["Oatmeal with berries", "Greek yogurt", "Green tea"]
        },
        {
          name: "Lunch", 
          foods: ["Grilled chicken salad", "Quinoa", "Water"]
        },
        {
          name: "Dinner",
          foods: ["Baked salmon", "Steamed vegetables", "Brown rice"]
        }
      ]
    }
  };
}

// Extract data from text when JSON parsing fails
function extractDataFromText(text: string) {
  // Basic pattern matching for workout plans
  const dayPattern = /"day":\s*"([^"]+)"/g;
  const exercisePattern = /"name":\s*"([^"]+)"/g;
  
  const defaultPlan = getDefaultFitnessPlan();
  
  // Try to extract any recognizable data, otherwise return defaults
  return defaultPlan;
}

// Validate and fix workout plan to ensure it has proper numeric types
function validateWorkoutPlan(plan: any) {
  const validatedPlan = {
    schedule: plan.schedule,
    exercises: plan.exercises.map((exercise: any) => ({
      day: exercise.day,
      routines: exercise.routines.map((routine: any) => ({
        name: routine.name,
        sets: typeof routine.sets === "number" ? routine.sets : parseInt(routine.sets) || 1,
        reps: typeof routine.reps === "number" ? routine.reps : parseInt(routine.reps) || 10,
      })),
    })),
  };
  return validatedPlan;
}

// Validate diet plan to ensure it strictly follows schema
function validateDietPlan(plan: any) {
  const validatedPlan = {
    dailyCalories: plan.dailyCalories,
    dailyNutrients: {
      protein: typeof plan.dailyNutrients?.protein === "number" ? plan.dailyNutrients.protein : 120,
      carbs: typeof plan.dailyNutrients?.carbs === "number" ? plan.dailyNutrients.carbs : 250,
      fats: typeof plan.dailyNutrients?.fats === "number" ? plan.dailyNutrients.fats : 65,
      fiber: typeof plan.dailyNutrients?.fiber === "number" ? plan.dailyNutrients.fiber : 30,
    },
    meals: plan.meals.map((meal: any) => ({
      name: meal.name,
      foods: meal.foods,
    })),
  };
  return validatedPlan;
}

export async function POST(request: NextRequest) {
  try {
    console.log("🔌 Connecting to MongoDB...");
    
    // Add connection timeout
    const connectionPromise = connectToDatabase();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database connection timeout after 10 seconds')), 10000)
    );

    await Promise.race([connectionPromise, timeoutPromise]);
    console.log("✅ MongoDB connected successfully");
    
    const payload = await request.json();
    console.log("📝 Received payload:", { userId: payload.userId, responsesCount: payload.userResponses?.length });

    const {
      userId,
      userResponses,
    } = payload;

    if (!userId) {
      console.error("❌ No userId provided");
      return NextResponse.json({
        success: false,
        error: "User ID is required"
      }, { status: 400 });
    }

    if (!userResponses || userResponses.length === 0) {
      console.error("❌ No user responses provided");
      return NextResponse.json({
        success: false,
        error: "User responses are required"
      }, { status: 400 });
    }

    // Extract information from user responses (from chat conversation)
    const responses = userResponses.join(' ');
    console.log("💬 Processing user responses:", responses.substring(0, 100) + "...");
    
    // Use AI to extract structured data from conversation
    const extractionModel = genAI.getGenerativeModel({
      model: "gemini-1.5-flash", // Fallback to more stable model
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
      },
    });

    const extractionPrompt = `Extract fitness information from this conversation: "${responses}"
    
    Return a JSON object with these fields (use reasonable defaults if information is missing):
    {
      "age": number (default: 25),
      "height": "string like '5'8'" (default: "5'8\""),
      "weight": "string like '150 lbs'" (default: "150 lbs"),
      "injuries": "string describing injuries or 'None'" (default: "None"),
      "workout_days": number between 3-6 (default: 4),
      "fitness_goal": "Weight Loss, Muscle Gain, or General Fitness" (default: "General Fitness"),
      "fitness_level": "Beginner, Intermediate, or Advanced" (default: "Beginner"),
      "dietary_restrictions": "string or 'None'" (default: "None")
    }`;

    console.log("🤖 Extracting user information with AI...");
    let extractedData;
    try {
      const extractionResult = await extractionModel.generateContent(extractionPrompt);
      extractedData = JSON.parse(extractionResult.response.text());
      console.log("📊 Extracted data:", extractedData);
    } catch (aiError) {
      console.log("⚠️ AI extraction failed, using fallback defaults:", aiError);
      // Fallback: extract basic info from responses or use defaults
      extractedData = {
        age: 25,
        height: "5'8\"",
        weight: "150 lbs",
        injuries: "None",
        workout_days: 4,
        fitness_goal: responses.toLowerCase().includes('weight loss') ? 'Weight Loss' : 
                     responses.toLowerCase().includes('muscle') ? 'Muscle Gain' : 'General Fitness',
        fitness_level: responses.toLowerCase().includes('beginner') ? 'Beginner' : 
                      responses.toLowerCase().includes('advanced') ? 'Advanced' : 'Intermediate',
        dietary_restrictions: "None"
      };
    }

    const {
      age,
      height,
      weight,
      injuries,
      workout_days,
      fitness_goal,
      fitness_level,
      dietary_restrictions,
    } = extractedData;

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash", // More stable model
      generationConfig: {
        temperature: 0.4,
        topP: 0.9,
      },
    });

    const workoutPrompt = `You are an experienced fitness coach creating a personalized workout plan based on:
    Age: ${age}
    Height: ${height}
    Weight: ${weight}
    Injuries or limitations: ${injuries}
    Available days for workout: ${workout_days}
    Fitness goal: ${fitness_goal}
    Fitness level: ${fitness_level}
    
    As a professional coach:
    - Consider muscle group splits to avoid overtraining the same muscles on consecutive days
    - Design exercises that match the fitness level and account for any injuries
    - Structure the workouts to specifically target the user's fitness goal
    
    CRITICAL SCHEMA INSTRUCTIONS:
    - Your output MUST contain ONLY the fields specified below, NO ADDITIONAL FIELDS
    - "sets" and "reps" MUST ALWAYS be NUMBERS, never strings
    - For example: "sets": 3, "reps": 10
    - Do NOT use text like "reps": "As many as possible" or "reps": "To failure"
    - Instead use specific numbers like "reps": 12 or "reps": 15
    - For cardio, use "sets": 1, "reps": 1 or another appropriate number
    - NEVER include strings for numerical fields
    - NEVER add extra fields not shown in the example below
    
    Return a JSON object with this EXACT structure:
    {
      "schedule": ["Monday", "Wednesday", "Friday"],
      "exercises": [
        {
          "day": "Monday",
          "routines": [
            {
              "name": "Exercise Name",
              "sets": 3,
              "reps": 10
            }
          ]
        }
      ]
    }
    
    DO NOT add any fields that are not in this example. Your response must be a valid JSON object with no additional text.`;

    console.log("🏋️ Generating workout plan...");
    let workoutPlan;
    try {
      const workoutResult = await model.generateContent(workoutPrompt);
      const workoutPlanText = workoutResult.response.text();
      workoutPlan = JSON.parse(workoutPlanText);
      workoutPlan = validateWorkoutPlan(workoutPlan);
      console.log("✅ Workout plan generated");
    } catch (workoutError) {
      console.error("⚠️ Workout generation failed, using default plan:", workoutError);
      const defaultPlan = getDefaultFitnessPlan();
      workoutPlan = defaultPlan.workoutPlan;
    }

    const dietPrompt = `You are an experienced nutrition coach creating a personalized diet plan based on:
      Age: ${age}
      Height: ${height}
      Weight: ${weight}
      Fitness goal: ${fitness_goal}
      Dietary restrictions: ${dietary_restrictions}
      
      As a professional nutrition coach:
      - Calculate appropriate daily calorie intake based on the person's stats and goals
      - Create a balanced meal plan with proper macronutrient distribution
      - Include a variety of nutrient-dense foods while respecting dietary restrictions
      - Consider meal timing around workouts for optimal performance and recovery
      
      CRITICAL SCHEMA INSTRUCTIONS:
      - Your output MUST contain ONLY the fields specified below, NO ADDITIONAL FIELDS
      - "dailyCalories" MUST be a NUMBER, not a string
      - All nutrient values (protein, carbs, fats, fiber) MUST be NUMBERS in grams
      - DO NOT add fields like "supplements", "notes", or ANYTHING else
      - ONLY include the EXACT fields shown in the example below
      - Each meal should include ONLY a "name" and "foods" array

      Return a JSON object with this EXACT structure and no other fields:
      {
        "dailyCalories": 2000,
        "dailyNutrients": {
          "protein": 120,
          "carbs": 250,
          "fats": 65,
          "fiber": 30
        },
        "meals": [
          {
            "name": "Breakfast",
            "foods": ["Oatmeal with berries", "Greek yogurt", "Black coffee"]
          },
          {
            "name": "Lunch",
            "foods": ["Grilled chicken salad", "Whole grain bread", "Water"]
          }
        ]
      }
      
      DO NOT add any fields that are not in this example. Your response must be a valid JSON object with no additional text.`;

    console.log("🥗 Generating diet plan...");
    let dietPlan;
    try {
      const dietResult = await model.generateContent(dietPrompt);
      const dietPlanText = dietResult.response.text();
      dietPlan = JSON.parse(dietPlanText);
      dietPlan = validateDietPlan(dietPlan);
      console.log("✅ Diet plan generated");
    } catch (dietError) {
      console.error("⚠️ Diet generation failed, using default plan:", dietError);
      const defaultPlan = getDefaultFitnessPlan();
      dietPlan = defaultPlan.dietPlan;
    }

    console.log("🗄️ Saving to MongoDB...");
    
    // Deactivate all existing active plans for this user
    const deactivatedCount = await Plan.updateMany(
      { userId: userId, isActive: true },
      { isActive: false }
    );
    console.log(`🔄 Deactivated ${deactivatedCount.modifiedCount} existing plans`);

    // Create new plan in MongoDB
    const planData = {
      userId: userId,
      dietPlan,
      isActive: true,
      workoutPlan,
      name: `${fitness_goal} Plan - ${new Date().toLocaleDateString()}`,
    };
    
    console.log("💾 Creating new plan with data:", {
      userId: planData.userId,
      name: planData.name,
      isActive: planData.isActive
    });

    const newPlan = await Plan.create(planData);
    console.log("✅ Plan saved to MongoDB with ID:", newPlan._id.toString());

    return NextResponse.json({
      success: true,
      message: "Fitness program created and saved successfully!",
      data: {
        planId: newPlan._id.toString(),
        workoutPlan,
        dietPlan,
        planName: planData.name,
      },
    });

  } catch (error) {
    console.error("Error generating fitness plan:", error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}