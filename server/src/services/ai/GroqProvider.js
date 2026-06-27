const { Groq } = require('groq-sdk');
const dotenv = require('dotenv');

dotenv.config();

class GroqProvider {
  constructor() {
    this.client = null;
    this.modelName = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  }

  init() {
    if (!this.client) {
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) {
        throw new Error('GROQ_API_KEY environment variable is not defined.');
      }
      this.client = new Groq({ apiKey });
    }
  }

  async generate(prompt, options = {}) {
    this.init();
    try {
      const chatCompletion = await this.client.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: options.systemPrompt || 'You are an assistant that must output structured JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        model: this.modelName,
        temperature: options.temperature ?? 0.1,
        response_format: { type: 'json_object' }
      });

      const responseText = chatCompletion.choices[0].message.content;
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Groq generation error:', error);
      throw new Error(`Groq AI generation failed: ${error.message}`);
    }
  }

  async chat(messages, options = {}) {
    this.init();
    try {
      const formattedMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      }));

      const systemPrompt = options.systemPrompt || 'You are an AI Database Copilot. You must return only JSON.';
      
      const chatCompletion = await this.client.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          ...formattedMessages
        ],
        model: this.modelName,
        temperature: options.temperature ?? 0.1,
        response_format: { type: 'json_object' }
      });

      const responseText = chatCompletion.choices[0].message.content;
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Groq chat error:', error);
      throw new Error(`Groq AI chat failed: ${error.message}`);
    }
  }
}

module.exports = GroqProvider;
