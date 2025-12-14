import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { VolatilityPoint, ModelType } from '../types';

interface VolChartProps {
  data: VolatilityPoint[];
  modelType: ModelType;
}

export const VolChart: React.FC<VolChartProps> = ({ data, modelType }) => {
  // Group data by expiry for multi-line chart
  const expiries = Array.from(new Set(data.map(d => d.expiry))) as string[];
  
  // Transform flat data to Recharts format: { strike: 100, '2025-06': 0.2, '2025-07': 0.25 }
  const strikes = (Array.from(new Set(data.map(d => d.strike))) as number[]).sort((a, b) => a - b);
  
  const chartData = strikes.map(strike => {
    const point: any = { strike };
    expiries.forEach(exp => {
      const match = data.find(d => d.strike === strike && d.expiry === exp);
      if (match) {
        point[exp] = match.iv;
        point[`${exp}_model`] = match.modelIv;
      }
    });
    return point;
  });

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="w-full h-full bg-slate-900 rounded-lg p-4 border border-slate-800 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-slate-100">Volatility Smile & Calibration</h3>
        <span className="px-2 py-1 bg-slate-800 text-xs rounded text-blue-400 border border-slate-700">
          Model: {modelType}
        </span>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            dataKey="strike" 
            stroke="#94a3b8" 
            label={{ value: 'Strike Price', position: 'insideBottomRight', offset: -5, fill: '#94a3b8' }} 
          />
          <YAxis 
            stroke="#94a3b8" 
            label={{ value: 'Implied Volatility', angle: -90, position: 'insideLeft', fill: '#94a3b8' }} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={(value: number) => (value * 100).toFixed(2) + '%'}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          
          {expiries.map((exp, index) => (
            <React.Fragment key={exp}>
              {/* Market Data Line */}
              <Line 
                type="monotone" 
                dataKey={exp} 
                name={`${exp} Market`} 
                stroke={colors[index % colors.length]} 
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
              {/* Model Fit Line (Dashed) */}
              <Line 
                type="monotone" 
                dataKey={`${exp}_model`} 
                name={`${exp} Fit`} 
                stroke={colors[index % colors.length]} 
                strokeWidth={1}
                strokeDasharray="5 5"
                dot={false}
              />
            </React.Fragment>
          ))}
          
          <ReferenceLine x={4000} stroke="red" label="ATM" strokeDasharray="3 3" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};