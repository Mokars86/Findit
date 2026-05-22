import React, { useState } from 'react';
import { VirtualFile } from '../types';
import { 
  X, Share2, Edit3, FolderInput, Heart, Lock, Unlock, Trash2, 
  FileText, Video, Image, AudioLines, Library, Download, FileArchive 
} from 'lucide-react';

interface FileDetailsModalProps {
  file: VirtualFile;
  onClose: () => void;
  onActionComplete: () => void;
}

export default function FileDetailsModal({ file, onClose, onActionComplete }: FileDetailsModalProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(file.name);
  const [isMoving, setIsMoving] = useState(false);
  const [targetFolder, setTargetFolder] = useState(file.folder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'image': return <Image className="w-12 h-12 text-blue-500" />;
      case 'video': return <Video className="w-12 h-12 text-cyan-500" />;
      case 'document': return <FileText className="w-12 h-12 text-amber-500" />;
      case 'audio': return <AudioLines className="w-12 h-12 text-emerald-500" />;
      case 'apk': return <Library className="w-12 h-12 text-violet-500" />;
      case 'download': return <Download className="w-12 h-12 text-pink-500" />;
      case 'archive': return <FileArchive className="w-12 h-12 text-gray-500" />;
      default: return <FileText className="w-12 h-12 text-blue-500" />;
    }
  };

  const getCategoryImage = (file: VirtualFile) => {
    // Return a stylish colored placeholder box to act as thumbnail since this is simulated
    let bgGradient = "from-blue-500/10 to-blue-500/30";
    if (file.category === 'video') bgGradient = "from-cyan-500/10 to-cyan-500/30";
    if (file.category === 'document') bgGradient = "from-amber-500/10 to-amber-500/30";
    if (file.category === 'audio') bgGradient = "from-emerald-500/10 to-emerald-500/30";
    if (file.category === 'apk') bgGradient = "from-violet-500/10 to-violet-500/30";
    if (file.category === 'archive') bgGradient = "from-gray-500/10 to-gray-500/30";

    return (
      <div className={`w-full h-40 bg-gradient-to-tr ${bgGradient} rounded-2xl flex flex-col items-center justify-center relative overflow-hidden group border border-slate-100`}>
        {getCategoryIcon(file.category)}
        <span className="text-xs font-mono text-slate-500 mt-2 uppercase tracking-widest">{file.extension} File</span>
        
        {file.isLocked && (
          <div className="absolute top-2 right-2 bg-rose-500 text-white p-1 rounded-full shadow-lg">
            <Lock className="w-4 h-4" />
          </div>
        )}
      </div>
    );
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  const triggerAction = async (action: string, payload: any = {}) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/files/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action,
          id: file.id,
          ...payload
        })
      });

      if (!response.ok) {
        throw new Error("Failed to execute file action.");
      }

      const data = await response.json();
      if (data.success) {
        setIsRenaming(false);
        setIsMoving(false);
        onActionComplete();
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    // Simulate share dialog
    alert(`⚡ Simulated Share Link for ${file.name}:\nhttps://findit.local/share/${file.id}`);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-950 text-lg">File Details</h3>
          <button 
            onClick={onClose} 
            className="p-1 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Preview Panel */}
          {getCategoryImage(file)}

          {/* Core metadata */}
          <div className="space-y-3">
            {isRenaming ? (
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500">Rename File</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter file name"
                  />
                  <button
                    disabled={loading}
                    onClick={() => triggerAction('rename', { name: newName })}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-slate-300"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsRenaming(false)}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h4 className="font-semibold text-slate-900 break-all text-base leading-snug">{file.name}</h4>
                <p className="text-sm text-slate-500 mt-1 italic leading-relaxed">{file.description || "No description provided."}</p>
              </div>
            )}

            {isMoving && (
              <div className="mt-3 p-3 bg-slate-50 rounded-xl space-y-2">
                <label className="text-xs font-semibold text-slate-600">Move File Location</label>
                <div className="flex gap-2">
                  <select
                    value={targetFolder}
                    onChange={(e) => setTargetFolder(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 bg-white rounded-lg text-sm text-slate-700"
                  >
                    <option value="Downloads">Downloads</option>
                    <option value="Downloads/APKs">Downloads/APKs</option>
                    <option value="Camera/Photos">Camera/Photos</option>
                    <option value="Camera/Videos">Camera/Videos</option>
                    <option value="Documents/Personal">Documents/Personal</option>
                    <option value="Documents/Finance">Documents/Finance</option>
                    <option value="Documents/Work">Documents/Work</option>
                    <option value="Music">Music</option>
                    <option value="Pictures/Screenshots">Pictures/Screenshots</option>
                    <option value="WhatsApp/Media/Images">WhatsApp/Media/Images</option>
                    <option value="WhatsApp/Media/Videos">WhatsApp/Media/Videos</option>
                  </select>
                  <button
                    disabled={loading}
                    onClick={() => triggerAction('move', { folder: targetFolder })}
                    className="px-3.5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                  >
                    Move
                  </button>
                  <button
                    onClick={() => setIsMoving(false)}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs text-rose-500 font-medium">{error}</p>
            )}

            {/* Detailed Properties Grid */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div className="space-y-0.5">
                <span className="text-xs text-slate-500">File Size</span>
                <p className="font-semibold text-slate-800">{formatSize(file.size)}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-xs text-slate-500">Location Folder</span>
                <p className="font-semibold text-slate-800 break-words">{file.folder}</p>
              </div>
              <div className="space-y-0.5 Colin">
                <span className="text-xs text-slate-500">Category Type</span>
                <p className="font-semibold text-slate-800 capitalize">{file.category}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-xs text-slate-500">Last Modified</span>
                <p className="font-semibold text-slate-800">{formatDate(file.modifiedAt)}</p>
              </div>
            </div>

            {file.tags && file.tags.length > 0 && (
              <div className="pt-2">
                <span className="text-xs text-slate-500">AI Extracted tags</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {file.tags.map((tag, i) => (
                    <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Action Buttons Grid */}
          <div className="pt-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest block mb-3">Actions</span>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={handleShare}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 text-slate-700 hover:bg-slate-50 active:bg-slate-100 hover:border-slate-200 transition-all gap-1.5"
              >
                <Share2 className="w-5 h-5 text-blue-500" />
                <span className="text-xs font-medium">Share</span>
              </button>

              <button
                onClick={() => { setIsRenaming(true); setIsMoving(false); }}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 text-slate-700 hover:bg-slate-50 active:bg-slate-100 hover:border-slate-200 transition-all gap-1.5"
              >
                <Edit3 className="w-5 h-5 text-teal-500" />
                <span className="text-xs font-medium">Rename</span>
              </button>

              <button
                onClick={() => { setIsMoving(true); setIsRenaming(false); }}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 text-slate-700 hover:bg-slate-50 active:bg-slate-100 hover:border-slate-200 transition-all gap-1.5"
              >
                <FolderInput className="w-5 h-5 text-amber-500" />
                <span className="text-xs font-medium">Move</span>
              </button>

              <button
                onClick={() => triggerAction('toggle-favorite')}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 text-slate-700 hover:bg-slate-50 active:bg-slate-100 hover:border-slate-200 transition-all gap-1.5"
              >
                <Heart className={`w-5 h-5 ${file.isFavorite ? 'fill-rose-500 text-rose-500' : 'text-rose-500'}`} />
                <span className="text-xs font-medium">{file.isFavorite ? "Unfavorite" : "Favorite"}</span>
              </button>

              <button
                onClick={() => triggerAction(file.isLocked ? 'unlock' : 'lock')}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 text-slate-700 hover:bg-slate-50 active:bg-slate-100 hover:border-slate-200 transition-all gap-1.5"
              >
                {file.isLocked ? (
                  <>
                    <Unlock className="w-5 h-5 text-indigo-500" />
                    <span className="text-xs font-medium">Unlock</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5 text-indigo-500" />
                    <span className="text-xs font-medium">Lock Files</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${file.name}?`)) {
                    triggerAction('delete');
                  }
                }}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 text-rose-600 hover:bg-rose-50 active:bg-rose-100 hover:border-rose-100 transition-all gap-1.5"
              >
                <Trash2 className="w-5 h-5 text-rose-500" />
                <span className="text-xs font-medium">Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
