import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import { SearchResult, FetchResult } from '../models/Web.js';

const DDG_SEARCH_URL = 'https://html.duckduckgo.com/html/';
const USER_AGENT = 'TraceLens/1.0 (MCP Web Client; +https://github.com/tracelens)';
const MAX_CONTENT_SIZE = parseInt(process.env.MAX_CONTENT_SIZE || '1048576', 10); // 1MB default

export class WebClient {
  /**
   * Search the web using DuckDuckGo Instant Answer API
   */
   async search(query: string): Promise<SearchResult[]> {
     try {
       const params = new URLSearchParams({
         q: query,
         kl: 'us-en',
         df: 'y'
       });

       const controller = new AbortController();
       const timeoutId = setTimeout(() => controller.abort(), 10000);

       const response = await fetch(`${DDG_SEARCH_URL}?${params}`, {
         method: 'POST',
         headers: {
           'User-Agent': USER_AGENT,
           'Content-Type': 'application/x-www-form-urlencoded',
           'Accept': 'text/html',
         },
         body: params,
         signal: controller.signal,
       });

       clearTimeout(timeoutId);

       if (!response.ok) {
         throw new Error(`Search API responded with ${response.status}`);
       }

       const html = await response.text();
       const $ = cheerio.load(html);
       
       const results: SearchResult[] = [];
       
       $('div.result').each((_, element) => {
         const $el = $(element);
         const title = $el.find('h2 a').text().trim();
         let url = $el.find('h2 a').attr('href');
         const snippet = $el.find('.result__snippet').text().trim();
         
         if (title && url && snippet && results.length < 10) {
           // Handle protocol relative URLs properly
           if (url.startsWith('//')) {
             url = `https:${url}`;
           }
           
           // Only add valid URLs
           try {
             new URL(url);
             results.push({
               title,
               url,
               snippet
             });
           } catch (e) {
             // Skip invalid URLs silently
           }
         }
       });

       if (results.length === 0) {
         return this.getMockSearchResults(query);
       }

       return results;

     } catch (error) {
       console.error('Search failed:', error);
       return this.getMockSearchResults(query);
     }
   }

  /**
   * Fetch and extract clean text content from a webpage
   */
   async fetchPage(url: string): Promise<FetchResult> {
     try {
       const controller = new AbortController();
       const timeoutId = setTimeout(() => controller.abort(), 15000);

       const response = await fetch(url, {
         headers: {
           'User-Agent': USER_AGENT,
           'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
         },
         signal: controller.signal,
       });

       clearTimeout(timeoutId);

       if (!response.ok) {
         throw new Error(`HTTP ${response.status}: ${response.statusText}`);
       }

       const contentType = response.headers.get('content-type') || '';
       if (!contentType.includes('text/html')) {
         throw new Error(`Non-HTML content type: ${contentType}`);
       }

       const html = await response.text();

       if (html.length > MAX_CONTENT_SIZE * 2) {
         console.warn(`Content size (${html.length} bytes) exceeds limit, truncating`);
       }

       const content = this.extractCleanText(html);
       const fetchedAt = new Date().toISOString();

       // Extract title from content or use URL
       const title = content.split('\n')[0].substring(0, 200) || url;

       return {
         url,
         title: title.trim(),
         content: content.substring(0, MAX_CONTENT_SIZE),
         fetchedAt,
       };
     } catch (error) {
       console.error(`Failed to fetch ${url}:`, error);
       throw new Error(`Failed to fetch page: ${error instanceof Error ? error.message : String(error)}`);
     }
   }

  /**
   * Extract clean text from HTML using Cheerio
   */
   private extractCleanText(html: string): string {
     const $ = cheerio.load(html);

     // Remove unwanted elements
     $('script, style, noscript, iframe, svg, nav, footer, header, aside, form, button, input, textarea, select, ad, .ad, .ads, .advertisement, .sidebar, .comment, .comments, .share, .social, .menu, .navigation, .navbar, .cookie, .cookies, .popup, .modal, .overlay, .banner').remove();

    // Get body text
    const body = $('body');
    if (!body.length) {
      return '';
    }

    // Extract text with structure preservation
    let text = '';
    body.find('*').each((_, element) => {
      const tag = element.tagName.toLowerCase();
      const elementText = $(element).text().trim();

      if (elementText && !$(element).children().length) {
        // Leaf node with text
        if (['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'th', 'blockquote', 'pre', 'code'].includes(tag)) {
          text += elementText + '\n';
          if (['p', 'div', 'li', 'blockquote'].includes(tag)) {
            text += '\n';
          }
        } else if (['br'].includes(tag)) {
          text += '\n';
        }
      }
    });

    // Clean up whitespace
    text = text
      .replace(/\n{3,}/g, '\n\n') // Multiple newlines to double
      .replace(/[ \t]+/g, ' ') // Multiple spaces to single
      .replace(/\n /g, '\n') // Space after newline
      .trim();

    return text;
  }

  /**
   * Fallback mock results when search fails
   */
  private getMockSearchResults(query: string): SearchResult[] {
    console.error(`Using mock search results for: ${query}`);
    return [
      {
        title: `Search result for "${query}" - 1`,
        url: 'https://example.com/result1',
        snippet: `This is a mock search result for your query "${query}". In production, real results would appear here.`,
      },
      {
        title: `Search result for "${query}" - 2`,
        url: 'https://example.com/result2',
        snippet: `Another mock result. Configure a search API for real results.`,
      },
    ];
  }
}

export const webClient = new WebClient();
