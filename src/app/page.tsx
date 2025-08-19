'use client';

import { useState, useEffect, useCallback } from 'react';
import ChatContainer from './components/ChatContainer';
import ScoreDisplay from './components/ScoreDisplay';
import { useAnalysisEngine, Message } from './components/AnalysisEngine';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const { result: analysisResult, analyzeMessages } = useAnalysisEngine();

  // Load messages from localStorage on initial render
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('chatMessages');
      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);
        setMessages(parsedMessages);
      }
    } catch (error) {
      console.error("Failed to load messages from localStorage", error);
      // If parsing fails, clear the storage
      localStorage.removeItem('chatMessages');
    }
  }, []);

  // Analyze and save messages whenever they change
  useEffect(() => {
    analyzeMessages(messages);
    try {
        if (messages.length > 0) {
            localStorage.setItem('chatMessages', JSON.stringify(messages));
        }
    } catch (error) {
        console.error("Failed to save messages to localStorage", error);
    }
  }, [messages, analyzeMessages]);

  const handleNewMessage = useCallback((newMessage: Message) => {
    setMessages(prevMessages => [...prevMessages, newMessage]);
  }, []);

  const clearChat = () => {
    if(confirm("本当にチャット履歴を削除しますか？この操作は元に戻せません。")) {
        setMessages([]);
        localStorage.removeItem('chatMessages');
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800">
            チャット盛り上がり度スコアリングアプリ
          </h1>
          <p className="text-gray-600 mt-2 text-lg">
            会話をリアルタイムで分析し、盛り上がりを可視化します。
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[70vh]">
          <div className="lg:col-span-2 h-full">
            <ChatContainer messages={messages} onNewMessage={handleNewMessage} />
          </div>
          <div className="lg:col-span-1 h-full">
            <ScoreDisplay analysisResult={analysisResult} />
          </div>
        </div>
        
        <footer className="text-center mt-8">
            <button 
                onClick={clearChat}
                className="px-6 py-2 font-semibold text-white bg-red-500 rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
                チャット履歴をリセット
            </button>
        </footer>
      </div>
    </main>
  );
}