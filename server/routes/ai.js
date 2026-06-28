import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Generate blog content with AI
router.post('/generate', protect, async (req, res) => {
  try {
    const { topic, category, tone = 'professional', length = 'medium' } = req.body;

    if (!topic) {
      return res.status(400).json({ success: false, message: 'Topic is required' });
    }

    const wordCount = length === 'short' ? '300-500' : length === 'long' ? '800-1200' : '500-800';

    const prompt = `Write a comprehensive blog post about: "${topic}"

Category: ${category || 'General'}
Tone: ${tone}
Target length: ${wordCount} words

Please provide:
1. An engaging title
2. A brief excerpt (2-3 sentences for SEO)
3. The full blog content in HTML format with proper headings (h2, h3), paragraphs, and lists where appropriate
4. 5 relevant tags

Format your response as JSON with this exact structure:
{
  "title": "...",
  "excerpt": "...",
  "content": "...(HTML content)...",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Only respond with valid JSON, no additional text.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = message.content[0].text;
    const cleanJson = responseText.replace(/```json\n?|\n?```/g, '').trim();
    const generated = JSON.parse(cleanJson);

    res.json({ success: true, generated });
  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate content: ' + error.message });
  }
});

// Generate blog title suggestions
router.post('/titles', protect, async (req, res) => {
  try {
    const { topic, category } = req.body;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: `Generate 5 catchy, SEO-friendly blog post titles about "${topic}" in the ${category || 'General'} category. Return only a JSON array of strings: ["title1", "title2", ...]`
      }]
    });

    const text = message.content[0].text.replace(/```json\n?|\n?```/g, '').trim();
    const titles = JSON.parse(text);
    res.json({ success: true, titles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Improve existing content
router.post('/improve', protect, async (req, res) => {
  try {
    const { content, instruction } = req.body;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `Improve the following blog content based on this instruction: "${instruction}"\n\nContent:\n${content}\n\nReturn only the improved HTML content, no explanations.`
      }]
    });

    res.json({ success: true, content: message.content[0].text });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
