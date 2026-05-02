import fetch from 'node-fetch';

export class LLMClient {
  private apiKey: string;
  private baseUrl = 'https://api.inceptionlabs.ai/v1';
  private model = 'mercury-2';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.INCEPTION_API_KEY || '';
    if (!this.apiKey) {
      console.warn('INCEPTION_API_KEY not set - LLM features will be disabled');
    }
  }

  isAvailable(): boolean {
    return this.apiKey.length > 0;
  }

  async chatCompletion(prompt: string, systemPrompt?: string): Promise<string> {
    if (!this.isAvailable()) {
      throw new Error('LLM client not configured - missing INCEPTION_API_KEY');
    }

    const messages: Array<{ role: string; content: string }> = [];
    
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    
    messages.push({ role: 'user', content: prompt });

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: 0.3,
          max_tokens: 1024
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`LLM API request failed: ${response.status} ${errorText}`);
      }

      const data = await response.json() as any;
      return data.choices?.[0]?.message?.content || '';
    } catch (error) {
      console.error('LLM API error:', error);
      throw error;
    }
  }

  async analyzePageContent(title: string, content: string): Promise<{
    summary: string;
    keyPoints: string[];
    categories: string[];
  }> {
    const prompt = `
Analyze this webpage content and return a structured JSON response only.

Page Title: ${title}

Content:
${content.substring(0, 8000)}

Return ONLY valid JSON with these fields:
{
  "summary": "1-2 paragraph executive summary of what this page is about",
  "keyPoints": ["array of 3-5 most important points from the page"],
  "categories": ["array of 2-3 relevant categories for this content"]
}

Do not include any other text outside the JSON.
    `.trim();

    const result = await this.chatCompletion(prompt, 'You are a content analysis assistant. Return only valid JSON.');
    
    try {
      return JSON.parse(result);
    } catch {
      // Fallback if JSON parsing fails
      return {
        summary: result.substring(0, 500),
        keyPoints: ['Content analyzed'],
        categories: ['General']
      };
    }
  }

  async generateChangeSummary(beforeContent: string, afterContent: string): Promise<{
    summary: string;
    changeType: 'added' | 'removed' | 'modified' | 'major' | 'minor';
    importance: 'low' | 'medium' | 'high' | 'critical';
    keyChanges: string[];
  }> {
    const prompt = `
Compare these two versions of content and identify what changed.

OLD VERSION:
${beforeContent.substring(0, 6000)}

---

NEW VERSION:
${afterContent.substring(0, 6000)}

Return ONLY valid JSON with these fields:
{
  "summary": "Clear human-readable summary of what changed",
  "changeType": "one of: added, removed, modified, major, minor",
  "importance": "one of: low, medium, high, critical",
  "keyChanges": ["array of specific changes that were made"]
}

Be specific about what actually changed, not just that "content was updated".
    `.trim();

    const result = await this.chatCompletion(prompt, 'You are a change detection assistant. Analyze differences and return only valid JSON.');
    
    try {
      return JSON.parse(result);
    } catch {
      return {
        summary: 'Content has been modified between versions',
        changeType: 'modified',
        importance: 'medium',
        keyChanges: ['Changes detected between snapshots']
      };
    }
  }
}

export const llmClient = new LLMClient();