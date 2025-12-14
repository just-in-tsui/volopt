import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { OptionData } from '../types';

interface GreeksPanelProps {
  options: OptionData[];
}

export const GreeksPanel: React.FC<GreeksPanelProps> = ({ options }) => {
  // Filter for nearest expiry and a range around ATM
  const relevantOptions = options
    .filter(o => o.type === 'call') // Show Call Greeks for simplicity in demo
    .slice(0, 10); // Take first 10 for demo clarity

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
        {/* Delta Exposure */}
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
            <h4 className="text-sm font-medium text-slate-400 mb-2">Delta Profile (Calls)</h4>
            <ResponsiveContainer width="100%" height={200}>
                <BarChart data={relevantOptions}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="strike" stroke="#64748b" tick={{fontSize: 10}} />
                    <YAxis stroke="#64748b" tick={{fontSize: 10}} />
                    <Tooltip 
                        cursor={{fill: '#334155', opacity: 0.4}}
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                    />
                    <Bar dataKey="delta" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>

        {/* Gamma Exposure */}
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
            <h4 className="text-sm font-medium text-slate-400 mb-2">Gamma Profile (Calls)</h4>
            <ResponsiveContainer width="100%" height={200}>
                <BarChart data={relevantOptions}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="strike" stroke="#64748b" tick={{fontSize: 10}} />
                    <YAxis stroke="#64748b" tick={{fontSize: 10}} />
                    <Tooltip 
                        cursor={{fill: '#334155', opacity: 0.4}}
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                    />
                    <Bar dataKey="gamma" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </div>
  );
};
