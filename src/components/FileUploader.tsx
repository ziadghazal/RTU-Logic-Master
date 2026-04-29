import React from 'react';
import * as XLSX from 'xlsx';
import { IOTag } from '../types';
import { Upload, FileText, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  onTagsLoaded: (tags: IOTag[]) => void;
}

export const FileUploader: React.FC<Props> = ({ onTagsLoaded }) => {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet) as any[];

      // Map common Excel columns to IOTag
      const tags: IOTag[] = json.map((row, idx) => ({
        tag: row.Tag || row.tag || row.Signal || `TAG_${idx}`,
        description: row.Description || row.description || row.Desc || 'No Description',
        type: (row.Type || row.type || 'DI').toUpperCase() as any,
        address: row.Address || row.address,
        unit: row.Unit || row.unit,
        min: row.Min || row.min,
        max: row.Max || row.max,
      }));

      onTagsLoaded(tags);
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-xl p-8 transition-all flex flex-col items-center justify-center gap-4 bg-slate-900/50",
        isDragging ? "border-engineering-blue bg-blue-500/10" : "border-slate-700 hover:border-slate-500"
      )}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFileUpload(file);
      }}
    >
      <div className="p-4 bg-slate-800 rounded-full text-engineering-blue bg-opacity-50">
        <Upload size={32} />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-white">Upload I/O List</h3>
        <p className="text-sm text-slate-400">Drag and drop your Excel (.xlsx) or CSV file</p>
      </div>
      <label className="cursor-pointer bg-engineering-blue hover:bg-blue-600 px-6 py-2 rounded-lg font-medium transition-colors text-white">
        browse files
        <input 
          type="file" 
          className="hidden" 
          accept=".xlsx, .xls, .csv" 
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
        />
      </label>
    </div>
  );
};
