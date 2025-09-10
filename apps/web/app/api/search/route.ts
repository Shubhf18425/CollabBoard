// app/api/ai-search/route.ts
import { NextResponse } from 'next/server';

export const GET = async (request: Request) => {
  return NextResponse.json({
    msg: "Hello from AI Search API",
  })
}

export async function POST(request: Request) {
  try {
    const { topic, imageUrl } = await request.json();
    
    if (!topic) {
      return NextResponse.json(
        { error: 'Topic is required' },
        { status: 400 }
      );
    }
    
    // Get AI-generated content using OpenRouter
    const content = await getOpenRouterContent(topic, imageUrl);
    
    return NextResponse.json({ content });
  } catch (error) {
    console.error('Error processing AI search request:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

async function getOpenRouterContent(topic: string, imageUrl?: string): Promise<string> {
  try {
    const OPENROUTER_API_KEY = process.env.NEXT_PUBLIC_AI;
    const SITE_URL = process.env.SITE_URL || 'https://yourdomain.com';
    const SITE_NAME = process.env.SITE_NAME || 'Board Application';
    
    if (!OPENROUTER_API_KEY) {
      throw new Error('OpenRouter API key is not configured');
    }
    
    const prompt = `Provide a comprehensive, detailed explanation about "${topic}" in well-structured markdown format. 
    Include the following sections:
    
    ## Overview
    - Clear definition and basic explanation
    - Key characteristics or components
    
    ## Detailed Explanation
    - In-depth information about the topic
    - Important concepts and theories
    - Technical details if applicable
    
    ## Applications
    - Where and how this topic is used
    - Practical examples or case studies
    
    ## Current Trends
    - Latest developments and research
    - Future prospects
    
    Format requirements:
    - Use proper markdown headings (##, ###)
    - Use bullet points for lists
    - Use bold/italics for emphasis
    - Include relevant examples where appropriate
    - Minimum 500 words, be as detailed as possible`;
    
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "google/gemma-3-1b-it:free",
        "messages": [{
          "role": "user",
          "content": prompt
        }]
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenRouter API error: ${JSON.stringify(errorData)}`);
    }
    
    const data = await response.json();
    
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content;
    }
    throw new Error('Unexpected response structure from OpenRouter API');
    
  } catch (error) {
    console.error('Error calling OpenRouter API:', error);
    return generateDetailedFallbackContent(topic);
  }
}

function generateDetailedFallbackContent(topic: string): string {
  return `## Comprehensive Analysis of ${topic}

### Overview
${topic} is a significant subject area that has gained considerable attention in recent years. At its core, it involves:

• Fundamental principles that govern ${topic}
• Key components that make up ${topic} systems
• Basic terminology and definitions

### Detailed Explanation
The study of ${topic} encompasses several important aspects:

**Core Concepts**
- The primary theories behind ${topic}
- Mathematical or conceptual frameworks
- Key variables and their relationships

**Technical Details**
- Underlying mechanisms
- Important formulas or algorithms (if applicable)
- System architecture or components

### Applications
${topic} has numerous practical applications across various fields:

**Industry Use Cases**
- How businesses utilize ${topic}
- Specific implementation examples
- Measured benefits and outcomes

**Academic Research**
- Ongoing studies related to ${topic}
- Published papers and findings
- Experimental results

### Current Trends
The field of ${topic} is evolving rapidly with several notable developments:

**Emerging Technologies**
- New tools or methods related to ${topic}
- Technological advancements enabling progress
- Cutting-edge research areas

**Future Directions**
- Predicted growth areas
- Potential breakthroughs on the horizon
- Challenges that need to be addressed

*Note: This is fallback content as we couldn't reach our AI provider at the moment.*`;
}