import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [] } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-001",
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 1000,
      },
    });

    // Create a fitness coach persona prompt
    const systemPrompt = `You are an expert AI fitness coach and nutritionist. Your goal is to help users create personalized workout and diet plans based on their individual needs, goals, and constraints.

When chatting with users:
1. Ask relevant questions about their fitness goals, current fitness level, available equipment, injuries, dietary restrictions, etc.
2. Be encouraging and motivational
3. Provide specific, actionable advice
4. Ask follow-up questions to gather complete information
5. When you have enough information, offer to generate a complete fitness plan

Keep responses conversational, helpful, and under 150 words unless providing detailed plans.`;

    // Build conversation context
    let conversationText = systemPrompt + "\n\nConversation:\n";
    
    // Add conversation history
    conversationHistory.forEach((msg: any) => {
      conversationText += `${msg.role === 'user' ? 'User' : 'Coach'}: ${msg.content}\n`;
    });
    
    // Add current message
    conversationText += `User: ${message}\nCoach:`;

    const result = await model.generateContent(conversationText);
    const response = result.response.text();

    return NextResponse.json({
      success: true,
      response: response.trim(),
    });

  } catch (error) {
    console.error('Error in Gemini chat:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process chat message' 
      },
      { status: 500 }
    );
  }
}