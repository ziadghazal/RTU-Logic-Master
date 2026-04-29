import React from 'react';
import { motion } from 'motion/react';
import * as XLSX from 'xlsx';
import { IOTag } from '../types';
import { Search, Info, Download } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  tags: IOTag[];
}

export const TagList: React.FC<Props> = ({ tags }) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredTags = tags.filter(t => 
    t.tag.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(tags);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RTU_IO_List_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'DI': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'DO': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'AI': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'AO': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Filter signals (Tag, Desc...)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-engineering-blue transition-all"
          />
        </div>
        <button
          onClick={exportToCSV}
          disabled={tags.length === 0}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium border border-slate-700 transition-colors"
          title="Export as CSV"
        >
          <Download size={16} />
          <span className="hidden sm:inline">Export CSV</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-900/40">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="sticky top-0 bg-slate-800/90 backdrop-blur-sm z-10 border-b border-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-300">Tag Name</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Type</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Description</th>
              <th className="px-4 py-3 font-semibold text-slate-300">Unit/Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredTags.map((tag, idx) => (
              <motion.tr 
                key={tag.tag + idx}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.01 }}
                className="hover:bg-slate-800/50 group whitespace-nowrap"
              >
                <td className="px-4 py-3 font-mono text-engineering-blue">{tag.tag}</td>
                <td className="px-4 py-3">
                  <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold border", getBadgeColor(tag.type))}>
                    {tag.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400 max-w-xs truncate group-hover:whitespace-normal" title={tag.description}>
                  {tag.description}
                </td>
                <td className="px-4 py-3 text-slate-500 text-xs italic">
                  {tag.unit || tag.address || '—'}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {filteredTags.length === 0 && (
          <div className="p-8 text-center text-slate-500 flex flex-col items-center gap-2">
            <Info size={24} />
            <p>No signals found matching your search</p>
          </div>
        )}
      </div>
    </div>
  );
};
