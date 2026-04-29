import React from 'react';
import { IOTag, LoopTask } from '../types';
import { FileText, Download, Printer, CheckSquare, Sparkles, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateLoopTasks } from '../services/gemini';
import { cn } from '../lib/utils';

interface Props {
  tags: IOTag[];
}

export const LoopCheckGenerator: React.FC<Props> = ({ tags }) => {
  const [tasks, setTasks] = React.useState<Record<string, LoopTask>>({});
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [expandedTags, setExpandedTags] = React.useState<Set<string>>(new Set());

  const handleGenerateTasks = async () => {
    setIsGenerating(true);
    try {
      const generated = await generateLoopTasks(tags);
      const taskMap = generated.reduce((acc, task) => {
        acc[task.tag] = task;
        return acc;
      }, {} as Record<string, LoopTask>);
      setTasks(taskMap);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleExpand = (tag: string) => {
    const next = new Set(expandedTags);
    if (next.has(tag)) next.delete(tag);
    else next.add(tag);
    setExpandedTags(next);
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="text-blue-400" size={20} />
            Loop Check Sheet Generator
          </h3>
          <p className="text-sm text-slate-500">Automated commissioning documents for site engineers.</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={handleGenerateTasks}
             disabled={isGenerating || tags.length === 0}
             className="bg-engineering-amber hover:bg-amber-600 disabled:opacity-50 text-slate-900 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-amber-500/10"
           >
             {isGenerating ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
             Auto-Generate Procedures
           </button>
           <button className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border border-slate-700">
             <Printer size={16} /> Print All
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-900/40">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="sticky top-0 bg-slate-800 z-10 border-b border-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-300 w-10"></th>
              <th className="px-4 py-3 font-semibold text-slate-300">Loop ID</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Signal Type</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Expected Value</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Tolerance</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {tags.map((tag, idx) => (
              <React.Fragment key={idx}>
                <tr 
                  className={cn(
                    "hover:bg-slate-800/30 transition-colors cursor-pointer",
                    expandedTags.has(tag.tag) && "bg-slate-800/50"
                  )}
                  onClick={() => toggleExpand(tag.tag)}
                >
                  <td className="px-4 py-4 text-slate-500">
                    {expandedTags.has(tag.tag) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </td>
                  <td className="px-4 py-4 font-mono text-engineering-blue whitespace-nowrap">{tag.tag}</td>
                  <td className="px-4 py-4 text-slate-400">{tag.type}</td>
                  <td className="px-4 py-4 text-slate-300 italic">
                    {tasks[tag.tag]?.expectedValue || (isGenerating ? '...' : 'Generated on demand')}
                  </td>
                  <td className="px-4 py-4 text-slate-400">
                    {tasks[tag.tag]?.tolerance || '—'}
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] border border-slate-700 text-slate-500 font-bold">
                      {tasks[tag.tag] ? 'READY' : 'PENDING'}
                    </span>
                  </td>
                </tr>
                <AnimatePresence>
                  {expandedTags.has(tag.tag) && (
                    <motion.tr
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-slate-900/60"
                    >
                      <td colSpan={6} className="px-12 py-4">
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-8">
                             <div>
                               <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Test Procedure</h4>
                               <p className="text-slate-300 leading-relaxed">
                                 {tasks[tag.tag]?.testProcedure || "Procedures not yet generated. Click 'Auto-Generate Procedures' to fetch commissioning steps for this signal via AI."}
                               </p>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                               <div>
                                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Scale / Unit</h4>
                                 <p className="text-slate-400">{tag.min} - {tag.max} {tag.unit || ''}</p>
                               </div>
                               <div>
                                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Address</h4>
                                 <p className="text-slate-400 font-mono text-xs">{tag.address || 'Hardwired'}</p>
                               </div>
                             </div>
                          </div>
                          <div className="flex gap-4 pt-2">
                             <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 bg-slate-800/40 px-2 py-1 rounded">
                               <CheckSquare size={10} /> Physical Connection
                             </div>
                             <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 bg-slate-800/40 px-2 py-1 rounded">
                               <CheckSquare size={10} /> Loop Continuity
                             </div>
                             <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 bg-slate-800/40 px-2 py-1 rounded">
                               <CheckSquare size={10} /> IO Database Sync
                             </div>
                          </div>
                        </div>
                      </td>
                    </motion.tr>
                  )}
                </AnimatePresence>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
