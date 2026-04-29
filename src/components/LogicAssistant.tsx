import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Sparkles, AlertCircle, Copy, Check } from 'lucide-react';
import { IOTag, LogicResult } from '../types';
import { generateLogic } from '../services/gemini';
import { cn } from '../lib/utils';

interface Props {
  tags: IOTag[];
}

export const LogicAssistant: React.FC<Props> = ({ tags }) => {
  const [prompt, setPrompt] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [result, setResult] = React.useState<LogicResult | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setResult(null);
    try {
      const data = await generateLogic(prompt, tags);
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const content = `Logic: ${result.explanation}\n\nCode:\n${result.pseudocode}`;
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const templates = [
    { label: 'Pump Duty/Standby', prompt: 'Control two pumps (P-101 and P-102) in duty/standby mode based on header pressure. Start P-101 if pressure < 5 bar. Switch to P-102 if P-101 fails or after 24h run time.' },
    { label: 'ESDV Shutdown', prompt: 'Emergency Shutdown Logic: Close ESDV-101 and ESDV-102 if High-High Pressure is detected on PT-101 (> 50 bar) or if the Manual Emergency Button is pressed.' },
    { label: 'Tank Level Control', prompt: 'High level protection for Tank-501. Stop inlet pump P-501 if level LT-501 > 90%. Allow restart only when level < 70%.' },
  ];

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-engineering-amber">
            <Brain size={20} />
            <h3 className="font-semibold">AI Logic Synthesizer</h3>
          </div>
          <div className="flex gap-2">
            {templates.map((t, i) => (
              <button
                key={i}
                onClick={() => setPrompt(t.prompt)}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-700 transition-colors"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the process logic (e.g. 'Start pump P-101 if level L-201 is above 80% and valve XV-301 is open')"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-sm min-h-[120px] focus:outline-none focus:ring-1 focus:ring-engineering-amber transition-all resize-none"
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="absolute bottom-4 right-4 bg-engineering-amber hover:bg-amber-600 disabled:opacity-50 text-slate-900 px-4 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all"
          >
            {isGenerating ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                <Sparkles size={16} />
              </motion.div>
            ) : (
              <Sparkles size={16} />
            )}
            {isGenerating ? 'Synthesizing...' : 'Generate Logic'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 pb-6"
            >
              <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
                <div className="bg-slate-800 px-4 py-2 flex justify-between items-center border-b border-slate-700">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Generated Logic</span>
                  <button 
                    onClick={copyToClipboard}
                    className="text-slate-400 hover:text-white transition-colors p-1"
                  >
                    {copied ? <Check size={16} className="text-engineering-emerald" /> : <Copy size={16} />}
                  </button>
                </div>
                <div className="p-4 bg-slate-950/50">
                  <pre className="font-mono text-xs text-blue-300 leading-relaxed whitespace-pre-wrap">
                    {result.pseudocode}
                  </pre>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-sm font-bold text-engineering-amber flex items-center gap-2 mb-3">
                    <AlertCircle size={14} /> Safety Interlocks
                  </h4>
                  <ul className="space-y-2">
                    {result.interlocks.map((item, i) => (
                      <li key={i} className="text-xs text-slate-400 flex items-start gap-2 before:content-['•'] before:text-amber-500">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 font-mono">
                  <h4 className="text-sm font-bold text-blue-400 flex items-center gap-2 mb-3">
                    <Brain size={14} /> Engineering Brief
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {result.explanation}
                  </p>
                </div>
              </div>

              {result.caeMatrix && result.caeMatrix.length > 0 && (
                <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
                  <div className="bg-slate-800 px-4 py-2 border-b border-slate-700">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cause & Effect Matrix</span>
                  </div>
                  <table className="w-full text-left text-[10px] border-collapse">
                    <thead>
                      <tr className="bg-slate-800/40 text-slate-500 uppercase tracking-tighter">
                        <th className="px-4 py-2 border-b border-slate-700">Cause (Input)</th>
                        <th className="px-4 py-2 border-b border-slate-700">Condition</th>
                        <th className="px-4 py-2 border-b border-slate-700">Effect (Output)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {result.caeMatrix.map((row, i) => (
                        <tr key={i} className="hover:bg-white/5">
                          <td className="px-4 py-3 font-medium text-slate-200">{row.cause}</td>
                          <td className="px-4 py-3 text-engineering-amber italic">{row.condition}</td>
                          <td className="px-4 py-3 text-engineering-emerald">{row.effect}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          ) : !isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 italic text-sm text-center px-8">
              <Sparkles size={32} className="mb-4 opacity-20" />
              <p>Type a process description above to generate PLC/RTU logic suggestions based on your uploaded I/O tags.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
