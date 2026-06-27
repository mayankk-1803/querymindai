const GroqProvider = require('./GroqProvider');

class AIProvider {
  constructor() {
    this.providers = {
      groq: new GroqProvider()
    };
    // Default to groq
    this.currentProvider = 'groq';
  }

  setProvider(name) {
    if (this.providers[name]) {
      this.currentProvider = name;
    } else {
      throw new Error(`AI Provider '${name}' is not configured.`);
    }
  }

  async generate(prompt, options = {}) {
    const provider = this.providers[this.currentProvider];
    if (!provider) {
      throw new Error(`AI Provider '${this.currentProvider}' is not initialized.`);
    }
    return await provider.generate(prompt, options);
  }

  async chat(messages, options = {}) {
    const provider = this.providers[this.currentProvider];
    if (!provider) {
      throw new Error(`AI Provider '${this.currentProvider}' is not initialized.`);
    }
    return await provider.chat(messages, options);
  }
}

// Export a singleton instance
module.exports = new AIProvider();
