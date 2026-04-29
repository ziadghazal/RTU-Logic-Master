export interface IOTag {
  tag: string;
  description: string;
  type: 'DI' | 'DO' | 'AI' | 'AO' | 'SI';
  address?: string;
  unit?: string;
  min?: number;
  max?: number;
  alarmLow?: number;
  alarmHigh?: number;
  scaling?: string; // e.g., 4-20mA, 0-10V
  feedbackTag?: string; // For commands, link to status tag
}

export interface LogicResult {
  pseudocode: string;
  interlocks: string[];
  alarms: string[];
  explanation: string;
  caeMatrix: { cause: string; effect: string; condition: string }[];
}

export interface ValidationIssue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  target?: string;
  category: 'Configuration' | 'Safety' | 'Logic';
}

export interface LoopTask {
  tag: string;
  expectedValue: string;
  tolerance: string;
  testProcedure: string;
}
