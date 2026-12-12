import { GoogleGenAI } from '@google/genai';
import { getGeminiApiKey } from '../config/env.js';

// Primary model for fast, high-quality text structuring and reasoning
const MODEL_NAME = 'gemini-2.5-flash';

/**
 * Enhances a bullet point or achievement using action verbs and STAR formatting.
 */
export const enhanceBulletPoint = async (rawText, targetRole = 'Software Engineer') => {
  const prompt = `
    You are an expert tech resume writer and career strategist.
    Rewrite the following resume achievement bullet point to be high-impact, action-oriented, and tailored for a "${targetRole}" position.
    
    Raw text: "${rawText}"
    
    Guidelines:
    1. Start with a strong action verb (e.g., Architected, Engineered, Streamlined).
    2. Preserve facts and metrics supplied in the input. Do not invent numbers or business impact.
    3. Emphasize relevant technical stack and problem-solving.
    4. Return ONLY a JSON object matching this schema:
       { "enhancedBullet": "string", "keyFocus": "string" }
  `;

  // Validate configuration before attempting any external request.
  const apiKey = getGeminiApiKey();
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    return JSON.parse(response.text);
  } catch {
    console.error('[Gemini AI Error - Bullet Enhancement]:');
    throw new Error('Failed to enhance bullet point with Gemini AI.');
  }
};

/**
 * Generates a targeted professional summary based on Master Profile data and target role.
 */
export const generateTargetedSummary = async (masterProfile, targetRole) => {
  const prompt = `
    You are an executive resume reviewer.
    Create a compelling, professional 3-sentence summary for a candidate applying for a "${targetRole}" role.

    Candidate Context:
    - Current Experience: ${JSON.stringify(masterProfile.experience || [])}
    - Top Skills: ${JSON.stringify(masterProfile.skills || [])}
    - Key Projects: ${JSON.stringify(masterProfile.projects || [])}

    Return ONLY a JSON object:
    {
      "summary": "string",
      "targetRole": "${targetRole}",
      "topHighlightedSkills": ["string"]
    }
  `;

  // Validate configuration before attempting any external request.
  const apiKey = getGeminiApiKey();
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    return JSON.parse(response.text);
  } catch {
    console.error('[Gemini AI Error - Summary Generation]:');
    throw new Error('Failed to generate summary with Gemini AI.');
  }
};

/**
 * Tailors a Master Profile for a specific Target Job Description or Role.
 */
export const tailorProfileForRole = async (masterProfile, targetJobDescription) => {
  const prompt = `
    Analyze the candidate's Master Profile against the target job description below.
    Re-rank their projects by relevance, rewrite their summary, and identify missing keywords.

    Job Description:
    "${targetJobDescription}"

    Master Profile:
    ${JSON.stringify(masterProfile)}

    Return ONLY a JSON object matching this structure:
    {
      "matchScore": number (0-100),
      "tailoredSummary": "string",
      "rankedProjectIds": ["string"],
      "recommendedSkillAdditions": ["string"],
      "atsOptimizationAdvice": ["string"]
    }
  `;

  // Validate configuration before attempting any external request.
  const apiKey = getGeminiApiKey();
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    return JSON.parse(response.text);
  } catch {
    console.error('[Gemini AI Error - Role Tailoring]:');
    throw new Error('Failed to analyze and tailor profile with Gemini AI.');
  }
};