import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, AlertTriangle, AlertCircle, Info, RefreshCw } from 'lucide-react';
import { IOTag, ValidationIssue } from '../types';
import { validateIOTags } from '../services/gemini';
import { cn } from '../lib/utils';

interface Props {
  tags: IOTag[];
}

export const LogicValidator: React.FC<Props> = ({ tags }) => {
  const [issues, setIssues] = React.useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = React.useState(false);

  const runValidation = async () => {
    setIsValidating(true);
    try {
      const results = await validateIOTags(tags);
      // Local heuristic checks as well
      const localIssues: ValidationIssue[] = [];
      
      // Check for commands without feedbacks
      tags.forEach(tag => {
        if (tag.type === 'DO' && !tag.description.toLowerCase().includes('reset') && !tag.description.toLowerCase().includes('stop')) {
          const hasFeedback = tags.some(t => 
            t.type === 'DI' && 
            t.description.toLowerCase().includes(tag.tag.toLowerCase().split('_')[0])
          );
          if (!hasFeedback) {
            localIssues.push({
              severity: 'warning',
              category: 'Safety',
              message: `Command "${tag.tag}" seems to lack a corresponding Digital Input feedback.`,
              target: tag.tag
            });
          }
        }
      });

      setIssues([...localIssues, ...results]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="text-engineering-emerald" size={20} />
            Logic Integrity Scan
          </h3>
          <p className="text-sm text-slate-500">AI-powered signal verification and conflict detection.</p>
        </div>
        <button
          onClick={runValidation}
          disabled={isValidating}
          className="bg-engineering-emerald hover:bg-emerald-600 disabled:opacity-50 text-slate-900 px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all"
        >
          {isValidating ? <RefreshCw className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
          {isValidating ? 'Scanning Systems...' : 'Start Integrity Audit'}
        </button>
      </div>

      <div className="flex-1 overflow-auto space-y-4">
        {issues.length > 0 ? (
          issues.map((issue, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                "p-4 rounded-xl border flex gap-4",
                issue.severity === 'error' ? "bg-rose-500/10 border-rose-500/30" : "bg-amber-500/10 border-amber-500/30"
              )}
            >
              <div className={cn(
                "p-2 rounded-lg h-fit",
                issue.severity === 'error' ? "bg-rose-500/20 text-rose-500" : "bg-amber-500/20 text-amber-500"
              )}>
                {issue.severity === 'error' ? <AlertCircle size={20} /> : <AlertTriangle size={20} />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    {issue.category || 'General'}
                  </span>
                  {issue.target && <span className="text-xs font-mono text-slate-300">{issue.target}</span>}
                </div>
                <p className="text-sm text-slate-200">{issue.message}</p>
              </div>
            </motion.div>
          ))
        ) : (
          !isValidating && (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl gap-4">
              <ShieldCheck size={48} className="opacity-10" />
              <p>Run a scan to detect missing signals, scaling errors, and safety hazards.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
