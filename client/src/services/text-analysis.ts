export function extractKeywords(text: string): string[] {
  const commonWords = new Set([
    'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 
    'with', 'to', 'for', 'of', 'as', 'by', 'that', 'this', 'it', 'from', 
    'they', 'she', 'he', 'her', 'his', 'their', 'what', 'where', 'when', 
    'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 
    'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 
    'so', 'than', 'too', 'very', 'can', 'will', 'just', 'should', 'now'
  ]);

  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.has(word));

  const frequency: Record<string, number> = {};
  words.forEach(word => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  return Object.entries(frequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
}

export function generateSubtopics(summary: string, mainTopic: string): Array<{
  title: string;
  description: string;
  estimatedTime: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}> {
  const sentences = summary.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  const keywords = extractKeywords(summary);
  const subtopics: Array<{
    title: string;
    description: string;
    estimatedTime: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  }> = [];

  keywords.slice(0, 5).forEach((keyword, index) => {
    subtopics.push({
      title: `${keyword} in ${mainTopic}`,
      description: sentences[index % sentences.length] || `Learn about ${keyword} and its role in ${mainTopic}.`,
      estimatedTime: '1-2 hours',
      difficulty: ['Beginner', 'Intermediate', 'Advanced'][Math.floor(Math.random() * 3)] as 'Beginner' | 'Intermediate' | 'Advanced'
    });
  });

  const commonSubtopics = [
    'Introduction and Fundamentals',
    'Core Concepts',
    'Key Principles',
    'Practical Applications',
    'Advanced Topics',
    'Best Practices',
    'Tools and Technologies',
    'Real-world Examples',
    'Current Trends',
    'Future Perspectives'
  ];

  commonSubtopics.slice(0, Math.max(2, 8 - subtopics.length)).forEach((title) => {
    if (!subtopics.some(s => s.title.includes(title.split(' ')[0]))) {
      subtopics.push({
        title: `${title} of ${mainTopic}`,
        description: `Comprehensive coverage of ${title.toLowerCase()} related to ${mainTopic}.`,
        estimatedTime: '1-2 hours',
        difficulty: ['Beginner', 'Intermediate', 'Advanced'][Math.floor(Math.random() * 3)] as 'Beginner' | 'Intermediate' | 'Advanced'
      });
    }
  });

  return subtopics.slice(0, 8); // Limit to 8 subtopics
}

export function createDailyRoadmap(subtopicsCount: number, duration: number): Array<{
  day: number;
  date: string;
  subtopicIndices: number[];
}> {
  const roadmap = [];
  const subtopicsPerDay = Math.max(1, Math.ceil(subtopicsCount / duration));
  
  let currentDay = 1;
  let subtopicIndex = 0;

  while (subtopicIndex < subtopicsCount && currentDay <= duration) {
    const daySubtopics = [];
    const endIndex = Math.min(subtopicIndex + subtopicsPerDay, subtopicsCount);
    
    for (let i = subtopicIndex; i < endIndex; i++) {
      daySubtopics.push(i);
    }

    roadmap.push({
      day: currentDay,
      date: new Date(Date.now() + (currentDay - 1) * 24 * 60 * 60 * 1000).toDateString(),
      subtopicIndices: daySubtopics
    });

    subtopicIndex = endIndex;
    currentDay++;
  }

  return roadmap;
}
