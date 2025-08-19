import { useState, useCallback } from 'react';

// Message type definition
export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'other';
  timestamp: number;
}

// Score breakdown
export interface ScoreDetails {
  activity: number;
  sentiment: number;
  interaction: number;
}

// Hook result
export interface AnalysisResult {
  totalScore: number;
  scores: ScoreDetails;
}

// Simple positive/negative word lists
const POSITIVE_WORDS = ['ありがとう', 'すごい', 'いいね', '楽しい', '面白い'];
const NEGATIVE_WORDS = ['ひどい', '最悪', 'だめ', '悲しい'];

// Custom hook for chat analysis
export const useAnalysisEngine = () => {
  const [result, setResult] = useState<AnalysisResult>({
    totalScore: 0,
    scores: { activity: 0, sentiment: 0, interaction: 0 },
  });

  const analyzeMessages = useCallback((messages: Message[]) => {
    if (messages.length === 0) {
      setResult({ totalScore: 0, scores: { activity: 0, sentiment: 0, interaction: 0 } });
      return;
    }

    // 1. Activity Score
    const messageFrequency = messages.length / ((Date.now() - messages[0].timestamp) / 60000); // messages per minute
    const avgLength = messages.reduce((acc, msg) => acc + msg.text.length, 0) / messages.length;
    let activity = Math.min(messageFrequency * 2, 2.5) + Math.min(avgLength / 20, 2.5); // Max 5

    // 2. Sentiment Score
    let sentiment = 2.5; // Start from neutral
    messages.forEach(msg => {
      if (POSITIVE_WORDS.some(word => msg.text.includes(word))) sentiment += 0.5;
      if (NEGATIVE_WORDS.some(word => msg.text.includes(word))) sentiment -= 0.5;
      if (msg.text.includes('!') || msg.text.includes('！')) sentiment += 0.2;
      if (msg.text.includes('?') || msg.text.includes('？')) sentiment += 0.2;
      if (/[\u{1F600}-\u{1F64F}]/u.test(msg.text)) sentiment += 0.3; // Emojis
    });
    sentiment = Math.max(0, Math.min(5, sentiment));

    // 3. Interaction Score
    let interaction = 0;
    for (let i = 1; i < messages.length; i++) {
      // Sender changed (turn-taking)
      if (messages[i].sender !== messages[i - 1].sender) {
        interaction += 0.5;
      }
      // Question followed by an answer
      if ((messages[i-1].text.includes('?') || messages[i-1].text.includes('？')) && messages[i].sender !== messages[i-1].sender) {
        interaction += 1;
      }
    }
    interaction = Math.max(0, Math.min(5, interaction));

    const newScores: ScoreDetails = {
        activity: parseFloat(activity.toFixed(1)),
        sentiment: parseFloat(sentiment.toFixed(1)),
        interaction: parseFloat(interaction.toFixed(1)),
    };

    const totalScore = Math.round(((newScores.activity + newScores.sentiment + newScores.interaction) / 15) * 100);

    setResult({ totalScore, scores: newScores });
  }, []);

  return { result, analyzeMessages };
};
