import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BacktestResult } from '../types';

export const BacktestWidget: React.FC = () => {
  const [strategy, setStrategy] = useState('straddle');
  const [isRunning, setIsRunning] = useState(false);
  
  // Mock Data generator
  const generateData = (): BacktestResult[] => {
    let equity = 10000;
    const data: BacktestResult[] = [];
    const now = new Date();
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      const dailyRet = (Math.random() - 0.45) * 200; // Random walk with slight drift
      equity += dailyRet;
      
      data.push({
        date: date.toISOString().split('T')[0],
        equity: equity,
        underlyingPrice: 4000 + (Math.random() * 100 - 50),
        pnl: dailyRet
      });
    }
    return data;
  };

  const [results, setResults] = useState<BacktestResult[]>(generateData());

  const runBacktest = () => {
    setIsRunning(true);
    // Simulate processing delay
    setTimeout(() => {
        setResults(generateData());
        setIsRunning(false);
    }, 800);
  };

  const totalPnL = results[results.length - 1].equity - results[0].equity;
  const isProfitable = totalPnL >= 0;

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Controls */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="font-semibold text-slate-200 mb-4">Strategy Configuration</h3>
            <div className="space-y-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-1 uppercase">Strategy Type</label>
                    <select 
                        value={strategy} 
                        onChange={(e) => setStrategy(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors"
                    >
                        <option value="straddle">Long Straddle</option>
                        <option value="iron_condor">Iron Condor</option>
                        <option value="calendar">Calendar Spread</option>
                        <option value="covered_call">Covered Call</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-1 uppercase">Lookback Period</label>
                    <select className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm focus:border-blue-500 outline-none">
                        <option>30 Days</option>
                        <option>60 Days</option>
                        <option>90 Days</option>
                    </select>
                </div>
                <button 
                    onClick={runBacktest}
                    disabled={isRunning}
                    className={`w-full py-2 px-4 rounded font-medium text-sm transition-all ${
                        isRunning 
                        ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50'
                    }`}
                >
                    {isRunning ? 'Simulating...' : 'Run Backtest'}
                </button>
            </div>
        </div>

        {/* Stats */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-col justify-center">
            <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                    <span className="block text-xs text-slate-500">Total P&L</span>
                    <span className={`text-xl font-bold ${isProfitable ? 'text-emerald-400' : 'text-red-400'}`}>
                        {totalPnL > 0 ? '+' : ''}{totalPnL.toFixed(2)}
                    </span>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                    <span className="block text-xs text-slate-500">Sharpe Ratio</span>
                    <span className="text-xl font-bold text-slate-200">1.42</span>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                    <span className="block text-xs text-slate-500">Max Drawdown</span>
                    <span className="text-xl font-bold text-red-400">-4.2%</span>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                    <span className="block text-xs text-slate-500">Win Rate</span>
                    <span className="text-xl font-bold text-blue-400">58%</span>
                </div>
            </div>
        </div>

        {/* Gemini Insight */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 overflow-y-auto">
             <h3 className="font-semibold text-slate-200 mb-2 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-400" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" opacity=".5"/>
                    <path d="M12 6a6 6 0 1 0 6 6 6 6 0 0 0-6-6zm0 10a4 4 0 1 1 4-4 4 4 0 0 1-4 4z"/>
                </svg>
                AI Analysis
             </h3>
             <p className="text-sm text-slate-400 leading-relaxed">
                Based on the recent backtest, the <strong>{strategy.replace('_', ' ')}</strong> strategy shows resilience in the current volatility regime. 
                However, the drawdown on Day 14 indicates sensitivity to rapid gamma expansion. Consider hedging with OTM wings.
             </p>
        </div>

      </div>

      {/* Chart */}
      <div className="flex-1 bg-slate-800 p-4 rounded-lg border border-slate-700 min-h-[300px]">
         <h4 className="text-sm font-medium text-slate-400 mb-4">Equity Curve</h4>
         <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={results}>
                <defs>
                    <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" tick={{fontSize: 10}} tickFormatter={(val) => val.substring(5)} />
                <YAxis stroke="#64748b" domain={['auto', 'auto']} tick={{fontSize: 10}} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                    itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="equity" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEquity)" strokeWidth={2} />
            </AreaChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};
