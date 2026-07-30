import React, { useState } from 'react';
import { VersionSnapshot } from '../../types/clipReview';
import { 
  History, 
  RotateCcw, 
  Plus, 
  Check, 
  Clock, 
  Layers, 
  FileDiff,
  Sparkles
} from 'lucide-react';

interface VersionHistoryModalProps {
  versions: VersionSnapshot[];
  currentVersionId: string;
  isOpen: boolean;
  onClose: () => void;
  onRestoreVersion: (snapshot: VersionSnapshot) => void;
  onCreateSnapshot: (versionName: string, changeNotes: string) => void;
}

export const VersionHistoryModal: React.FC<VersionHistoryModalProps> = ({
  versions,
  currentVersionId,
  isOpen,
  onClose,
  onRestoreVersion,
  onCreateSnapshot,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [newChangeNotes, setNewChangeNotes] = useState('');

  if (!isOpen) return null;

  const handleCreateSubmit = () => {
    if (!newVersionName.trim()) return;
    onCreateSnapshot(newVersionName, newChangeNotes || 'Manual editor snapshot');
    setNewVersionName('');
    setNewChangeNotes('');
    setShowCreateForm(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            Clip Version History Snapshots ({versions.length})
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white font-bold">
            ✕
          </button>
        </div>

        {/* Create Snapshot Button / Form */}
        {!showCreateForm ? (
          <button
            onClick={() => setShowCreateForm(true)}
            className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:border-indigo-500 text-indigo-300 font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 text-indigo-400" />
            Create New Version Snapshot
          </button>
        ) : (
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-white">New Version Snapshot</h4>
            <input
              type="text"
              value={newVersionName}
              onChange={(e) => setNewVersionName(e.target.value)}
              placeholder="e.g. v2.1 - Client Approved Subtitle Polish"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            />
            <textarea
              value={newChangeNotes}
              onChange={(e) => setNewChangeNotes(e.target.value)}
              placeholder="Notes on what changed in this version..."
              rows={2}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowCreateForm(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateSubmit}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl"
              >
                Save Snapshot
              </button>
            </div>
          </div>
        )}

        {/* List of Version Snapshots */}
        <div className="max-h-72 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
          {versions.map((ver) => {
            const isCurrent = ver.versionId === currentVersionId;
            return (
              <div
                key={ver.versionId}
                className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                  isCurrent
                    ? 'bg-indigo-950/80 border-indigo-500 shadow-md ring-1 ring-indigo-500/40'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs text-white">{ver.versionName}</span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" /> Active
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{ver.timestamp}</span>
                </div>

                <p className="text-slate-400 text-xs italic">"{ver.changeNotes}"</p>

                <div className="pt-2 flex items-center justify-between border-t border-slate-800/80 text-[11px] text-slate-400">
                  <span>Subtitles: {ver.subtitles.length} lines | Style: {ver.captionStyle.preset}</span>
                  {!isCurrent && (
                    <button
                      onClick={() => {
                        onRestoreVersion(ver);
                        onClose();
                      }}
                      className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Restore Version
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex justify-end border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl"
          >
            Close Version History
          </button>
        </div>

      </div>
    </div>
  );
};
