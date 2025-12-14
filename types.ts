export enum ModelType {
  BlackScholes = 'Black-Scholes',
  Heston = 'Heston Stochastic',
  SVI = 'SVI Parametric',
}

export interface OptionData {
  strike: number;
  expiry: string;
  type: 'call' | 'put';
  bid: number;
  ask: number;
  last: number;
  iv: number; // Implied Volatility
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
}

export interface VolatilityPoint {
  strike: number;
  iv: number;
  expiry: string;
  modelIv?: number; // Calculated by the selected model
}

export interface BacktestResult {
  date: string;
  equity: number;
  underlyingPrice: number;
  pnl: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface StrategyConfig {
  name: string;
  description: string;
  riskLevel: 'Low' | 'Medium' | 'High';
}
