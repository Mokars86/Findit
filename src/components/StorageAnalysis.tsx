import React, { useEffect, useState } from 'react';
import { StorageStats, Recommendation, VirtualFile } from '../types';
import { HardDrive, Trash2, ArrowRight, ShieldCheck, Flame, Cpu, Image, Video, FileText, Music, Library, Download, FileArchive } from 'lucide-react';

interface StorageAnalysisProps {
  files: VirtualFile[];
  onRefresh: () => void;
  onFileSelect: (file: VirtualFile) => void;
}

export default function StorageAnalysis({ files, onRefresh, onFileSelect }: StorageAnalysisProps) {
  const [stats, setStats] = useState<StorageStats | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [cleaningId, setCleaningId] = useState<string | null>(null);

  const fetchStatsAndRecs = async () => {
    try {
      setLoading(true);
      const [statsRes, recsRes] = await Promise.all([
        fetch('/api/storage/stats'),
        fetch('/api/recommendations')
      ]);

      if (statsRes.ok && recsRes.ok) {
        const statsData = await statsRes.json();
        const recsData = await recsRes.json();
        setStats(statsData);
        setRecommendations(recsData.recommendations);
      }
    } catch (err) {
      console.error("Failed to load storage details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatsAndRecs();
  }, [files]);

  const handleCleanRecommendation = async (rec: Recommendation) => {
    setCleaningId(rec.id);
    try {
      if (rec.type === 'junk_cache') {
        // Simulated junk clear
        await new Promise(r => setTimeout(r, 1000));
        alert("🧹 52 MB of temporary system files and background logs cleared successfully!");
        setRecommendations(prev => prev.filter(r => r.id !== rec.id));
      } else {
        // Delete all affected files!
        for (const fileId of rec.filesAffected) {
          // Delete duplicate files (keeping the original for group duplicates)
          if (rec.type === 'duplicate') {
            const index = rec.filesAffected.indexOf(fileId);
            if (index === 0) continue; // Keep the original first file, delete other duplicate copies!
          }
          await fetch('/api/files/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id: fileId })
          });
        }
        await new Promise(r => setTimeout(r, 800));
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCleaningId(null);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'image': return <Image className="w-4 h-4 text-blue-500" />;
      case 'video': return <Video className="w-4 h-4 text-cyan-500" />;
      case 'document': return <FileText className="w-4 h-4 text-amber-500" />;
      case 'audio': return <Music className="w-4 h-4 text-emerald-500" />;
      case 'apk': return <Library className="w-4 h-4 text-violet-500" />;
      case 'archive': return <FileArchive className="w-4 h-4 text-gray-400" />;
      default: return <Download className="w-4 h-4 text-pink-500" />;
    }
  };

  const formatSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 mt-4 font-medium">Crunching storage stats...</p>
      </div>
    );
  }

  const { totalSize, usedSize } = stats;
  const usedGB = (usedSize / (1024 * 1024 * 1024)).toFixed(1);
  const totalGB = (totalSize / (1024 * 1024 * 1024)).toFixed(0);
  const freeGB = ((totalSize - usedSize) / (1024 * 1024 * 1024)).toFixed(1);
  const usedPercent = Math.min(((usedSize / totalSize) * 100), 100);

  // Filter for oversized files > 40MB inside our active state
  const largeFilesList = files
    .filter(f => f.size > 15 * 1024 * 1024)
    .sort((a, b) => b.size - a.size);

  return (
    <div className="space-y-6">
      {/* Overview Block */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Device Partition</span>
              <h3 className="font-bold text-slate-900 text-base">Storage Space</h3>
            </div>
          </div>
          <span className="text-xs bg-slate-100 text-slate-700 font-mono font-semibold px-2 py-1 rounded-md">
            {usedGB} GB of {totalGB} GB Used
          </span>
        </div>

        {/* Circular Storage Metric Area */}
        <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Custom high quality SVG gauge */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="60"
                className="stroke-slate-100"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="60"
                className="stroke-blue-600 transition-all duration-1000 ease-out"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 60}
                strokeDashoffset={2 * Math.PI * 60 * (1 - usedPercent / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-slate-900">{usedPercent.toFixed(0)}%</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Used Space</span>
            </div>
          </div>

          <div className="flex-1 space-y-4 w-full">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-blue-600 rounded-full"></span>
                <span className="text-slate-600 font-medium">Used Storage</span>
              </div>
              <span className="font-semibold text-slate-950">{usedGB} GB</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-slate-200 rounded-full"></span>
                <span className="text-slate-600 font-medium">Free Storage</span>
              </div>
              <span className="font-semibold text-slate-950">{freeGB} GB</span>
            </div>

            {/* Simulated cleanup widget */}
            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs">
              <span className="text-emerald-600 flex items-center gap-1 font-bold">
                <ShieldCheck className="w-4 h-4" /> Device is Optimized
              </span>
              <span className="text-slate-500 font-medium">Vault usage: {formatSize(stats.totalSecured)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Bar chart details */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h4 className="font-bold text-slate-900 text-sm tracking-wide">Storage Breakdown by Type</h4>
        
        {/* Visual stack bar */}
        <div className="h-4 bg-slate-50 rounded-full overflow-hidden flex">
          {stats.categoryStats.filter(s => s.size > 0).map((stat, idx) => {
            const ratio = (stat.size / usedSize) * 100;
            return (
              <div 
                key={idx} 
                style={{ width: `${Math.max(ratio, 1.5)}%`, backgroundColor: stat.color }}
                className="h-full first:rounded-l-full last:rounded-r-full group relative transition-all"
                title={`${stat.label}: ${formatSize(stat.size)}`}
              />
            );
          })}
        </div>

        {/* Legend grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {stats.categoryStats.map((stat, idx) => (
            <div key={idx} className="flex items-start gap-2 p-2 bg-slate-50/50 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="p-1 rounded-lg bg-white shadow-sm mt-0.5">
                {getCategoryIcon(stat.category)}
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium block">{stat.label}</span>
                <span className="text-[11px] font-mono text-slate-800 font-semibold">{formatSize(stat.size)}</span>
                <span className="text-[9px] text-slate-400 font-medium block">{stat.count} items</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Cleanup Recommendations List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-900 text-sm block">Smart Cleanup Recommendations</h4>
          <span className="text-rose-500 font-semibold text-xs flex items-center gap-1 font-mono uppercase">
            <Flame className="w-3.5 h-3.5 animate-pulse" /> Active Analysis
          </span>
        </div>

        {recommendations.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl text-center space-y-2">
            <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
            <h5 className="font-bold text-emerald-950 text-sm">Perfect Score! No Junk Detected</h5>
            <p className="text-xs text-emerald-700">All duplicate or inactive items have been cleared. Device storage status is optimal.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div 
                key={rec.id} 
                className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-3.5 justify-between hover:border-slate-200 transition-all"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${rec.severity === 'high' ? 'bg-red-500' : 'bg-amber-500'}`} />
                    <h5 className="font-bold text-slate-900 text-sm">{rec.title}</h5>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{rec.description}</p>
                  
                  <span className="inline-block text-[11px] font-mono font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full mt-2">
                    Reclaim {formatSize(rec.potentialSavings)}
                  </span>
                </div>

                <button
                  disabled={cleaningId === rec.id}
                  onClick={() => handleCleanRecommendation(rec)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 self-center shrink-0 disabled:bg-slate-300"
                >
                  {cleaningId === rec.id ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Cleaning...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Free Up Space</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Large File Scanning and indexing */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div>
          <h4 className="font-bold text-slate-900 text-sm">Oversized Items ({largeFilesList.length})</h4>
          <p className="text-xs text-slate-500 mt-0.5">Files exceeding 15MB which consume major storage partitions.</p>
        </div>

        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {largeFilesList.map((file) => (
            <div 
              key={file.id}
              onClick={() => onFileSelect(file)}
              className="p-3 bg-slate-50/50 hover:bg-slate-50 rounded-xl flex items-center justify-between border border-transparent hover:border-slate-100 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  {getCategoryIcon(file.category)}
                </div>
                <div className="min-w-0">
                  <h5 className="font-semibold text-slate-800 text-xs truncate group-hover:text-blue-600 transition-colors break-all pr-2">
                    {file.name}
                  </h5>
                  <span className="text-[10px] text-slate-400 block font-medium">{file.folder} • {file.extension.toUpperCase()}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono font-bold text-slate-700">{formatSize(file.size)}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:transform group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          ))}

          {largeFilesList.length === 0 && (
            <p className="text-xs text-center text-slate-400 py-6">No files exceeding 15MB recorded on device.</p>
          )}
        </div>
      </div>
    </div>
  );
}
