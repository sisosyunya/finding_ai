'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { Message } from '../AnalysisEngine';

interface ChatContainerProps {
  messages: Message[];
  onNewMessage: (message: Message) => void;
}

const ChatContainer: React.FC<ChatContainerProps> = ({ messages, onNewMessage }) => {
  const [inputValue, setInputValue] = useState('');
  const [currentSender, setCurrentSender] = useState<'user' | 'other'>('user');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;

    const newMessage: Message = {
      id: Date.now(),
      text: inputValue,
      sender: currentSender,
      timestamp: Date.now(),
    };

    onNewMessage(newMessage);
    setInputValue('');
  };

  const toggleSender = () => {
    setCurrentSender(prev => prev === 'user' ? 'other' : 'user');
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 rounded-lg shadow-inner">
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map(msg => (
          <div key={msg.id} className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-lg px-4 py-2 max-w-xs lg:max-w-md ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
              <p className="text-sm">{msg.text}</p>
              <span className="text-xs opacity-75">{new Date(msg.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-white border-t">
        <div className="flex items-center mb-2">
            <button onClick={toggleSender} className="px-3 py-1 text-sm font-semibold text-white bg-gray-400 rounded-full hover:bg-gray-500 focus:outline-none">
              送信者: {currentSender === 'user' ? '自分' : '相手'}
            </button>
        </div>
        <form onSubmit={handleSendMessage} className="flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="メッセージを入力..."
            className="flex-1 px-4 py-2 border rounded-full text-black focus:outline-none　 focus:ring-2 focus:ring-blue-500"
          />
          <button type="submit" className="ml-3 px-6 py-2 font-semibold text-white bg-blue-500 rounded-full hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            送信
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatContainer;
