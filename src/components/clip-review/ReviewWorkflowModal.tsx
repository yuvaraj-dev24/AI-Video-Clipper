import React, { useState } from 'react';
import { ReviewStatus, ReviewAuditLog } from '../../types/clipReview';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MessageSquare, 
  AlertTriangle, 
  FileCheck, 
  History, 
  ShieldCheck,
  Send
} from 'lucide-react';

interface ReviewWorkflowModalProps {
  status: ReviewStatus;
  auditLogs: ReviewAuditLog[];
  onApprove: (notes: string) => void;
  onReject: (reason: string, notes: string) => void;
  isOpen: boolean;
  onClose: () => void;
  mode: 'approve' | 'reject' | 'history';
}

const REJECTION_REASONS = [
  'Subtitle Spelling or Timing Typo',
  'Brand Logo Obscuring Active Speaker',
  'Audio Cut Off Early / Bad Pacing',
  'Incorrect Aspect Ratio Framing',
  'Inappropriate Content or Claim',
  'Other Custom Critique'
];

export const ReviewWorkflowModal: React.FC<ReviewWorkflowModalProps> = ({
  status,
  auditLogs,
  onApprove,
  onReject,
  isOpen,
  onClose,
  mode,
}) => {
  const [notes, setNotes] = useState('');
  const [selectedReason, setSelectedReason] = useState(REJECTION_REASONS[0]);

  if (!isOpen) return null;

  const handleApproveSubmit = () => {
    onApprove(notes || 'Clip approved without additional changes.');
    setNotes('');
    onClose();
  };

  const handleRejectSubmit = () => {
    onReject(selectedReason, notes);
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            {mode === 'approve' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
            {mode === 'reject' && <XCircle className="w-5 h-5 text-red-400" />}
            {mode === 'history' && <History className="w-5 h-5 text-indigo-400" />}
            
            {mode === 'approve' && 'Approve Clip for Production'}
            {mode === 'reject' && 'Reject Clip & Request Revisions'}
            {mode === 'history' && 'Review Approval Audit History'}
          </h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white font-bold">
            ✕
          </button>
        </div>

        {/* APPROVE MODE */}
        {mode === 'approve' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              You are approving this video clip. Once approved, the clip will be marked as production-ready for automated social media scheduling.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Approval Feedback Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Great hook! Captions look crisp and timing is perfect."
                rows={3}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleApproveSubmit}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm Approval
              </button>
            </div>
          </div>
        )}

        {/* REJECT MODE */}
        {mode === 'reject' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              Provide feedback for the video editing team. The clip status will be updated to "Changes Requested".
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Primary Reason for Rejection
              </label>
              <select
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
              >
                {REJECTION_REASONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Specific Revision Details / Timecodes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="At 00:04.2, the subtitle word 'SaaS' is misspelled as 'Saas'. Please adjust logo size."
                rows={3}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-red-500 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-red-600/30 flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                Submit Rejection
              </button>
            </div>
          </div>
        )}

        {/* AUDIT LOG HISTORY MODE */}
        {mode === 'history' && (
          <div className="space-y-4">
            <div className="max-h-64 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
              {auditLogs.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-6">No audit log entries recorded yet.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded-full border ${
                        log.action === 'APPROVED' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                        log.action === 'REJECTED' ? 'bg-red-950 text-red-300 border-red-800' :
                        'bg-indigo-950 text-indigo-300 border-indigo-800'
                      }`}>
                        {log.action}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                    </div>

                    <p className="text-white font-semibold text-xs mt-1">Reviewer: {log.reviewerName}</p>
                    {log.rejectionReason && (
                      <p className="text-red-400 text-[11px] font-semibold">Reason: {log.rejectionReason}</p>
                    )}
                    <p className="text-slate-400 text-[11px] italic">"{log.notes}"</p>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 flex justify-end border-t border-slate-800">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl"
              >
                Close Audit Log
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
