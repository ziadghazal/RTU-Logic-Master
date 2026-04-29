/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { IOTag } from './types';
import { 
  Terminal, 
  Activity, 
  Zap, 
  Search, 
  FileCheck, 
  Settings,
  ShieldCheck,
  ChevronRight,
  Database,
  Brain,
  Sparkles,
  CheckCircle2,
  Table as TableIcon
} from 'lucide-react';
import { FileUploader } from './components/FileUploader';
import { TagList } from './components/TagList';
import { LogicAssistant } from './components/LogicAssistant';
import { LogicValidator } from './components/LogicValidator';
import { LoopCheckGenerator } from './components/LoopCheckGenerator';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

type Tab = 'io' | 'logic' | 'validator' | 'loopcheck';

export default function App() {
  const [tags, setTags] = React.useState<IOTag[]>([]);
  const [activeTab, setActiveTab] = React.useState<Tab>('io');

  const stats = [
    { label: 'Total Tags', value: tags.length, icon: Database, color: 'text-blue-400' },
    { label: 'DI', value: tags.filter(t => t.type === 'DI').length, icon: Zap, color: 'text-purple-400' },
    { label: 'AI', value: tags.filter(t => t.type === 'AI').length, icon: Activity, color: 'text-amber-400' },
    { label: 'System Health', value: tags.length > 0 ? 'Optimal' : '-', icon: ShieldCheck, color: 'text-emerald-400' },
  ];

  return (
    <div className="flex h-screen bg-industrial-base overflow-hidden">
      {/* Sidebar Navigation */}
      <nav className="w-20 lg:w-64 border-r border-slate-800 flex flex-col items-center lg:items-stretch py-6 px-4 gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-engineering-blue rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Terminal size={24} />
          </div>
          <div className="hidden lg:block">
            <h1 className="text-white font-bold leading-none">RTU MASTER</h1>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Expert Logic Engine</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {[
            { id: 'io', label: 'I/O Signal List', icon: FileCheck },
            { id: 'logic', label: 'Logic Synthesizer', icon: Brain },
            { id: 'validator', label: 'Integrity Validator', icon: ShieldCheck },
            { id: 'loopcheck', label: 'Loop Check Sheets', icon: TableIcon },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={cn(
                "group flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative overflow-hidden",
                activeTab === item.id 
                  ? "bg-engineering-blue/10 text-engineering-blue" 
                  : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/50"
              )}
            >
              <item.icon size={20} />
              <span className="hidden lg:block font-medium text-sm">{item.label}</span>
              {activeTab === item.id && (
                <motion.div 
                  layoutId="navIndicator"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-engineering-blue"
                />
              )}
            </button>
          ))}
        </div>

        <div className="mt-auto lg:p-4 bg-slate-900/50 rounded-2xl border border-slate-800 hidden lg:block">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Active System</span>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse ring-4 ring-emerald-500/20" />
          </div>
          <p className="text-xs text-slate-400 font-mono truncate">ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar / Stats */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-industrial-base/50 backdrop-blur-xl">
          <div className="flex items-center gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-2">
                <stat.icon size={14} className={stat.color} />
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">{stat.label}</span>
                  <span className="text-sm text-slate-300 font-mono font-bold">{stat.value}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
             <button className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors">
               <Settings size={14} />
               <span>Settings</span>
             </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <section className="flex-1 overflow-hidden p-8">
          <AnimatePresence mode="wait">
            {!tags.length ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center gap-8"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-bold text-white tracking-tight">Initialization Required</h2>
                  <p className="text-slate-500 max-w-md mx-auto">Upload your RTU I/O list to begin logic synthesis, signal validation, and automated sheet generation.</p>
                </div>
                <div className="w-full max-w-xl">
                  <FileUploader onTagsLoaded={setTags} />
                </div>
                <div className="flex gap-4">
                  <div className="px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700 flex items-center gap-2 text-xs text-slate-400">
                    <CheckCircle2 size={12} className="text-emerald-500" />
                    Excel (XLSX, XLS) Supported
                  </div>
                  <div className="px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700 flex items-center gap-2 text-xs text-slate-400">
                    <CheckCircle2 size={12} className="text-emerald-500" />
                    CSV Parser Enabled
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col gap-6"
              >
                {/* Active Tab Header */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-widest">
                      <span>Engineering Dashboard</span>
                      <ChevronRight size={12} />
                      <span className="text-white">
                        {activeTab === 'io' && 'I/O Tag Analyzer'}
                        {activeTab === 'logic' && 'AI Logic Synthesizer'}
                        {activeTab === 'validator' && 'Logic Integrity Checker'}
                        {activeTab === 'scada' && 'SCADA Visualizer'}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setTags([])}
                    className="text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1 font-bold uppercase tracking-widest"
                  >
                    Reset Project
                  </button>
                </div>

                {/* Tab Views */}
                <div className="flex-1 bg-industrial-card border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-sm">
                  {/* Subtle Background Pattern */}
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none overflow-hidden">
                    <div className="grid grid-cols-20 grid-rows-20 w-full h-full">
                      {Array.from({ length: 400 }).map((_, i) => (
                        <div key={i} className="border-[0.5px] border-white" />
                      ))}
                    </div>
                  </div>

                  <div className="relative h-full">
                    {activeTab === 'io' && <TagList tags={tags} />}
                    {activeTab === 'logic' && <LogicAssistant tags={tags} />}
                    {activeTab === 'validator' && <LogicValidator tags={tags} />}
                    {activeTab === 'loopcheck' && <LoopCheckGenerator tags={tags} />}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
