'use client';

import React, { useEffect, useState } from 'react';
import { Radar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
} from 'chart.js';
import type { ScoreDetails, AnalysisResult } from '../AnalysisEngine';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale
);

interface ScoreDisplayProps {
  analysisResult: AnalysisResult;
}

const getExcitementLevel = (score: number): { level: string, color: string } => {
  if (score < 20) return { level: '静か', color: 'text-gray-500' };
  if (score < 40) return { level: '穏やか', color: 'text-blue-500' };
  if (score < 60) return { level: '普通', color: 'text-green-500' };
  if (score < 80) return { level: '活発', color: 'text-yellow-500' };
  return { level: '最高潮！', color: 'text-red-500' };
};

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ analysisResult }) => {
  const { totalScore, scores } = analysisResult;
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    setHistory(prev => [...prev, totalScore].slice(-20)); // Keep last 20 scores
  }, [totalScore]);

  const excitement = getExcitementLevel(totalScore);

  const radarData = {
    labels: ['活発度', '感情', '対話'],
    datasets: [
      {
        label: 'スコア',
        data: [scores.activity, scores.sentiment, scores.interaction],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: {
          display: true,
        },
        suggestedMin: 0,
        suggestedMax: 5,
        ticks: {
            stepSize: 1
        }
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  const lineData = {
    labels: history.map((_, i) => i + 1),
    datasets: [
      {
        label: '総合スコア推移',
        data: history,
        fill: true,
        backgroundColor: 'rgba(75,192,192,0.2)',
        borderColor: 'rgba(75,192,192,1)',
        tension: 0.3,
      },
    ],
  };

  const lineOptions = {
    scales: {
        y: {
            min: 0,
            max: 100,
        },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">盛り上がりスコア</h2>
      <div className="flex items-center justify-center mb-4">
        <span className="text-7xl font-bold text-gray-800">{totalScore}</span>
        <span className="text-2xl font-semibold text-gray-500 ml-2">/ 100</span>
      </div>
      <div className={`text-center text-3xl font-bold mb-6 ${excitement.color}`}>
        {excitement.level}
      </div>
      <div className="flex-grow" style={{ minHeight: '200px' }}>
        <h3 className="text-lg font-semibold text-gray-700 mb-2 text-center">スコア内訳</h3>
        <Radar data={radarData} options={radarOptions} />
      </div>
      <div className="flex-grow mt-6" style={{ minHeight: '150px' }}>
        <h3 className="text-lg font-semibold text-gray-700 mb-2 text-center">スコア推移</h3>
        <Line data={lineData} options={lineOptions} />
      </div>
    </div>
  );
};

export default ScoreDisplay;
