import React, { useMemo, useState } from 'react';
import { Columns, Plus, Search, Table } from 'lucide-react';
import {
  EXECUTIVE_STAGE_META,
  type ExecutiveDeal,
  type ExecutiveDealStage
} from '../../types/dealRoom';

interface ExecutivePipelineSectionProps {
  deals: ExecutiveDeal[];
  searchQuery: string;
  onSelectDeal: (deal: ExecutiveDeal) => void;
  onMoveStage: (dealId: string, targetStage: ExecutiveDealStage) => Promise<{ success: boolean; error?: string }>;
  onOpenNewDeal: () => void;
}

export const ExecutivePipelineSection: React.FC<ExecutivePipelineSectionProps> = ({
  deals,
  searchQuery,
  onSelectDeal,
  onMoveStage,
  onOpenNewDeal
}) => {
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [stageFilter, setStageFilter] = useState<'all' | ExecutiveDealStage>('all');
  const [stageError, setStageError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deals.filter((d) => {
      if (stageFilter !== 'all' && d.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.dealCode.toLowerCase().includes(q) ||
        d.organizationName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [deals, stageFilter, searchQuery]);

  const handleStageSelect = async (dealId: string, nextStage: ExecutiveDealStage) => {
    setStageError(null);
    const res = await onMoveStage(dealId, nextStage);
    if (!res.success) {
      setStageError(res.error || 'Could not move deal stage.');
      setTimeout(() => setStageError(null), 5000);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">10-Stage Deal Pipeline</h2>
          <p className="text-xs text-slate-400">
            Track partnerships cleanly from New Opportunities through Executive Approval and Completed execution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as 'all' | ExecutiveDealStage)}
            className="px-2.5 py-1.5 rounded-lg bg-[#0D1628] border border-slate-700 text-xs text-slate-200"
          >
            <option value="all">All 10 Stages ({deals.length})</option>
            {EXECUTIVE_STAGE_META.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label} ({deals.filter((d) => d.stage === s.id).length})
              </option>
            ))}
          </select>

          <div className="flex rounded-lg bg-[#0D1628] border border-slate-700 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`px-2.5 py-1 rounded text-xs flex items-center gap-1 ${
                viewMode === 'board' ? 'bg-[#D4AF37] text-black font-semibold' : 'text-slate-300'
              }`}
            >
              <Columns className="w-3.5 h-3.5" /> Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 rounded text-xs flex items-center gap-1 ${
                viewMode === 'table' ? 'bg-[#D4AF37] text-black font-semibold' : 'text-slate-300'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Table
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenNewDeal}
            className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-black text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> New Deal
          </button>
        </div>
      </div>

      {stageError && (
        <div className="p-3 rounded-lg bg-red-950/40 border border-red-600/50 text-xs text-red-200">
          {stageError}
        </div>
      )}

      {deals.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#0D1628] border border-slate-800 text-center space-y-3">
          <p className="text-sm font-medium text-white">Pipeline is clean — 0 active deals recorded.</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Create a Deal Room record directly or convert a verified opportunity from the Opportunities discovery hub.
          </p>
          <button
            type="button"
            onClick={onOpenNewDeal}
            className="px-4 py-2 rounded-lg bg-[#D4AF37] text-black text-xs font-bold"
          >
            Create First Deal
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="rounded-xl bg-[#0D1628] border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#081020] border-b border-slate-800 text-[11px] font-mono text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Code &amp; Title</th>
                <th className="px-4 py-3">Partner</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Estimated</th>
                <th className="px-4 py-3 text-right">Verified</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((deal) => (
                <tr key={deal.id} className="hover:bg-[#111C33] transition">
                  <td className="px-4 py-3">
                    <div className="font-mono text-[10px] text-[#D4AF37]">{deal.dealCode}</div>
                    <div className="font-semibold text-white">{deal.title}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{deal.organizationName}</td>
                  <td className="px-4 py-3">
                    <select
                      value={deal.stage}
                      onChange={(e) => void handleStageSelect(deal.id, e.target.value as ExecutiveDealStage)}
                      className="px-2 py-1 rounded bg-[#081020] border border-slate-700 text-[11px] text-slate-200"
                    >
                      {EXECUTIVE_STAGE_META.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200">
                    ${deal.estimatedPipelineValueUsd.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-400">
                    ${deal.verifiedDealValueUsd.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-400">
                    {deal.submissionDeadline || deal.nextActionDeadline || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectDeal(deal)}
                      className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {EXECUTIVE_STAGE_META.filter((s) => stageFilter === 'all' || s.id === stageFilter).map((stage) => {
            const stageDeals = filtered.filter((d) => d.stage === stage.id);
            return (
              <div
                key={stage.id}
                className="w-72 shrink-0 rounded-xl bg-[#0B1324] border border-slate-800 flex flex-col max-h-[580px]"
              >
                <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200 truncate">{stage.label}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#081020] border border-slate-700 text-[10px] font-mono text-[#D4AF37] tabular-nums">
                    {stageDeals.length}
                  </span>
                </div>
                <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                  {stageDeals.length === 0 ? (
                    <div className="p-4 text-center text-[11px] text-slate-500">No deals</div>
                  ) : (
                    stageDeals.map((deal) => (
                      <button
                        key={deal.id}
                        type="button"
                        onClick={() => onSelectDeal(deal)}
                        className="w-full p-3 rounded-lg bg-[#0F192E] hover:bg-[#14223E] border border-slate-800 hover:border-[#D4AF37]/50 text-left space-y-2 transition"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                          <span className="text-[#D4AF37] font-bold">{deal.dealCode}</span>
                          <span className="uppercase text-slate-400">{deal.priority}</span>
                        </div>
                        <div className="text-xs font-semibold text-white line-clamp-2">{deal.title}</div>
                        <div className="text-[11px] text-slate-400 truncate">{deal.organizationName}</div>
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-1 border-t border-slate-800/80">
                          <span className="text-slate-200">${deal.estimatedPipelineValueUsd.toLocaleString()} est</span>
                          {deal.verifiedDealValueUsd > 0 && (
                            <span className="text-emerald-400">${deal.verifiedDealValueUsd.toLocaleString()}</span>
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default ExecutivePipelineSection;
