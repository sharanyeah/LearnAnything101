export interface WikipediaSummary {
  title: string;
  extract: string;
  description?: string;
}

export async function fetchWikipediaSummary(topic: string): Promise<string> {
  try {
    const response = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`
    );
    
    if (!response.ok) {
      throw new Error('Topic not found on Wikipedia');
    }
    
    const data: WikipediaSummary = await response.json();
    return data.extract || `${topic} is a fascinating subject that encompasses various concepts and applications.`;
  } catch (error) {
    console.error('Wikipedia API error:', error);
    return `${topic} is an important field of study with many interconnected concepts and practical applications.`;
  }
}

export function generateWikipediaUrl(topic: string): string {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(topic)}`;
}

export function generateYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function generateGoogleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
