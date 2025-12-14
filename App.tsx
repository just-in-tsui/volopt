import React, { useState, useEffect } from 'react';
import { ModelType, OptionData, VolatilityPoint } from './types';
import { VolChart } from './components/VolChart';
import { GreeksPanel } from './components/GreeksPanel';
import { BacktestWidget } from './components/BacktestWidget';
import { GeminiChat } from './components/GeminiChat';

// Mock Data Generators
const generateMockSurface = (model: ModelType): VolatilityPoint[] => {
  const strikes = [3800, 3850, 3900, 3950, 4000, 4050, 4100, 4150, 4200];
  const expiries = ['Jun 25', 'Jul 25', 'Sep 25'];
  const points: VolatilityPoint[] = [];

  expiries.forEach((exp, i) => {
    strikes.forEach(k => {
      // Basic Smile Curve
      const dist = (k - 4000) / 4000;
      const baseIv = 0.15 + (i * 0.02);
      const skew = dist * dist * 4; // Parabolic smile
      const iv = baseIv + skew;
      
      // Model Fit variance
      let modelError = 0;
      if (model === ModelType.BlackScholes) modelError = Math.abs(dist) * 0.05; // BS assumes flat, so bad fit on wings
      if (model === ModelType.Heston) modelError = Math.random() * 0.005; // Better fit
      if (model === ModelType.SVI) modelError = 0.001; // Tightest fit

      points.push({
        strike: k,
        expiry: exp,
        iv: iv,
        modelIv: iv + modelError * (Math.random() > 0.5 ? 1 : -1)
      });
    });
  });
  return points;
};

const generateOptionChain = (): OptionData[] => {
    const chain: OptionData[] = [];
    const strikes = [3800, 3900, 4000, 4100, 4200];
    strikes.forEach(k => {
        chain.push({
            strike: k, expiry: 'Jun 25', type: 'call',
            bid: 10 + Math.random() * 5, ask: 12 + Math.random() * 5, last: 11,
            iv: 0.18, delta: 0.5 + (4000 - k) / 1000, gamma: 0.002, theta: -0.05, vega: 0.15, rho: 0.04
        });
    });
    return chain;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'backtest'>('dashboard');
  const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.Heston);
  const [volData, setVolData] = useState<VolatilityPoint[]>([]);
  const [options, setOptions] = useState<OptionData[]>([]);
  
  // "Live" data simulation
  useEffect(() => {
    setVolData(generateMockSurface(selectedModel));
    setOptions(generateOptionChain());
  }, [selectedModel]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500 selection:text-white flex">
      
      {/* Sidebar Navigation */}
      <aside className="w-16 md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col fixed h-full z-10 transition-all duration-300">
        <div className="p-4 border-b border-slate-800 flex items-center justify-center md:justify-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-900/50">
                V
            </div>
            <span className="hidden md:block font-bold text-lg tracking-tight text-white">VolOpt</span>
        </div>

        <nav className="flex-1 py-6 space-y-2">
            <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                    activeTab === 'dashboard' ? 'bg-slate-800 text-blue-400 border-r-2 border-blue-500' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                <span className="hidden md:block font-medium">Dashboard</span>
            </button>
            <button 
                onClick={() => setActiveTab('backtest')}
                className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                    activeTab === 'backtest' ? 'bg-slate-800 text-blue-400 border-r-2 border-blue-500' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
            >
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
               <span className="hidden md:block font-medium">Backtest Engine</span>
            </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
             <div className="bg-slate-800/50 rounded p-3 text-xs text-slate-400 hidden md:block">
                 <p className="font-semibold text-slate-300">System Status</p>
                 <div className="flex items-center gap-2 mt-2">
                     <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                     API: Connected
                 </div>
                 <div className="flex items-center gap-2 mt-1">
                     <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                     Data: Real-time
                 </div>
             </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-16 md:ml-64 p-4 md:p-8 overflow-y-auto h-screen scroll-smooth">
        
        {/* Top Header */}
        <header className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">
                    {activeTab === 'dashboard' ? 'Volatility Surface Analysis' : 'Strategy Backtester'}
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                    {activeTab === 'dashboard' ? 'Calibrate models and analyze skews.' : 'Simulate historical performance of volatility strategies.'}
                </p>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-white">SPX 4,120.50</p>
                    <p className="text-xs text-green-400">+12.40 (+0.3%)</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                    <span className="text-sm font-bold text-blue-400">JS</span>
                </div>
            </div>
        </header>

        {/* Content Render */}
        {activeTab === 'dashboard' && (
            <div className="space-y-6">
                {/* Control Bar */}
                <div className="bg-slate-900 rounded-lg p-4 border border-slate-800 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-slate-400">Calibration Model:</label>
                        <select 
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value as ModelType)}
                            className="bg-slate-800 border border-slate-600 rounded px-3 py-1.5 text-sm focus:border-blue-500 outline-none hover:bg-slate-700 transition-colors"
                        >
                            {Object.values(ModelType).map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2 text-sm">
                         <span className="px-3 py-1 bg-slate-800 rounded border border-slate-700">RMSE: <span className="text-green-400">0.0024</span></span>
                         <span className="px-3 py-1 bg-slate-800 rounded border border-slate-700">Arb Violation: <span className="text-green-400">None</span></span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[500px]">
                    <div className="lg:col-span-2 h-full">
                        <VolChart data={volData} modelType={selectedModel} />
                    </div>
                    <div className="h-full flex flex-col gap-4">
                         <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 flex-1">
                            <h3 className="text-sm font-semibold text-slate-300 mb-3">Model Parameters</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500">v0 (Initial Vol)</span>
                                    <span className="font-mono text-blue-300">0.045</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500">κ (Mean Rev)</span>
                                    <span className="font-mono text-blue-300">3.210</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500">θ (Long Term)</span>
                                    <span className="font-mono text-blue-300">0.062</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-800 pb-2">
                                    <span className="text-slate-500">ρ (Correlation)</span>
                                    <span className="font-mono text-blue-300">-0.710</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">σ (Vol of Vol)</span>
                                    <span className="font-mono text-blue-300">0.400</span>
                                </div>
                            </div>
                         </div>
                         
                         <div className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 p-4 rounded-lg border border-blue-900/50 flex-1">
                            <h3 className="text-sm font-semibold text-blue-200 mb-2">Signal Alert</h3>
                            <div className="text-xs text-slate-300 space-y-2">
                                <p><strong>Skew Flattening:</strong> Put skew has decreased by 1.2% in the last hour.</p>
                                <p><strong>IV > RV:</strong> 30D spread is currently at 98th percentile.</p>
                                <div className="mt-4">
                                    <button className="w-full py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs rounded transition-colors">Generate Trade Idea</button>
                                </div>
                            </div>
                         </div>
                    </div>
                </div>

                {/* Greeks Section */}
                <div className="h-80">
                     <GreeksPanel options={options} />
                </div>
            </div>
        )}

        {activeTab === 'backtest' && (
            <div className="h-[calc(100vh-140px)]">
                <BacktestWidget />
            </div>
        )}

        {/* Gemini Assistant Chat - Always available */}
        <GeminiChat 
            modelType={selectedModel}
            currentIv={0.18} // Mock
            currentSkew={-0.12} // Mock
        />

      </main>
    </div>
  );
}
