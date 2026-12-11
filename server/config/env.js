import 'dotenv/config';

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (
    !secret ||
    Buffer.byteLength(secret.trim(), 'utf8') < 32 ||
    /^(?:your_|fallback|example|placeholder)|change_me|change_in_prod/i.test(secret.trim())
  ) {
    throw new Error('JWT_SECRET must be configured with a strong private value of at least 32 bytes.');
  }
  return secret;
};

export const getGeminiApiKey = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || /^(?:your_|fallback|example|placeholder)/i.test(apiKey)) {
    const error = new Error('Gemini AI is not configured. Set GEMINI_API_KEY to enable AI features.');
    error.statusCode = 503;
    throw error;
  }
  return apiKey;
};
