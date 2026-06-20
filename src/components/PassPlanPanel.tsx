import { Ticket, TrendingDown, Target, CheckCircle, XCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useMetroStore } from '@/store/metroStore';
import { getLineById } from '@/data/metroNetwork';
import type { PassPlanRecommendation } from '@/types/metro';
import { cn } from '@/lib/utils';

function PassPlanCard({
  recommendation,
  isBest,
  monthlyTrips,
}: {
  recommendation: PassPlanRecommendation;
  isBest: boolean;
  monthlyTrips: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const { passPlan, monthlyCostWithPass, monthlyCostWithoutPass, savings, breakEvenTrips, isRecommended, applicable, applicableLinesNames } = recommendation;

  if (!applicable) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 opacity-60">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center">
              <XCircle size={16} className="text-slate-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-500 line-through">{passPlan.name}</h4>
              <p className="text-xs text-slate-400">线路不适用</p>
            </div>
          </div>
          <span className="text-xs text-slate-400">¥{passPlan.price}/月</span>
        </div>
      </div>
    );
  }

  const oneWayFare = monthlyCostWithoutPass / 2 / monthlyTrips;
  const oneWayWithCap = Math.min(oneWayFare, passPlan.maxFareCap);

  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-all',
        isBest
          ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-400 shadow-lg shadow-green-100'
          : 'bg-white border-slate-200 hover:border-indigo-300',
      )}
    >
      <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {isBest && (
              <span className="px-2 py-0.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                <CheckCircle size={10} />
                最划算
              </span>
            )}
            <h4 className={cn(
              'text-sm font-bold',
              isBest ? 'text-green-800' : 'text-slate-800',
            )}>
              {passPlan.name}
            </h4>
          </div>
          <p className="text-xs text-slate-500 mb-2">{passPlan.description}</p>

          <div className="grid grid-cols-3 gap-2 mb-2">
            <div className="bg-white/70 rounded-lg p-2">
              <div className="text-[10px] text-slate-500 mb-0.5">月卡价格</div>
              <div className="text-sm font-bold text-slate-800">¥{passPlan.price}</div>
            </div>
            <div className="bg-white/70 rounded-lg p-2">
              <div className="text-[10px] text-slate-500 mb-0.5">单次封顶</div>
              <div className="text-sm font-bold text-indigo-600">¥{passPlan.maxFareCap}</div>
            </div>
            <div className="bg-white/70 rounded-lg p-2">
              <div className="text-[10px] text-slate-500 mb-0.5">每月花费</div>
              <div className={cn(
                'text-sm font-bold',
                savings > 0 ? 'text-green-600' : 'text-slate-600',
              )}>
                ¥{monthlyCostWithPass.toFixed(2)}
              </div>
            </div>
          </div>

          {savings > 0 ? (
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1 text-green-600">
                <TrendingDown size={12} />
                <span className="font-semibold">每月省 ¥{savings.toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-1 text-amber-600">
                <Target size={12} />
                <span className="font-semibold">{breakEvenTrips} 次回本</span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">
              当前通勤次数下月卡不划算
            </div>
          )}
        </div>
        <button className="ml-2 text-slate-400 hover:text-slate-600">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-3">
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">适用线路</div>
            <div className="flex flex-wrap gap-1.5">
              {applicableLinesNames.map((name, idx) => {
                const line = getLineById(passPlan.applicableLines[idx]);
                return (
                  <span
                    key={idx}
                    className="px-2 py-0.5 text-xs rounded-md text-white font-medium"
                    style={{ backgroundColor: line?.color ?? '#666' }}
                  >
                    {name.split('（')[0]}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="bg-white/60 rounded-lg p-3 space-y-2">
            <div className="text-xs font-semibold text-slate-700 mb-1">费用明细</div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>单程票价</span>
              <span>¥{oneWayFare.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>月卡后单程</span>
              <span>¥{oneWayWithCap.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>每月往返次数</span>
              <span>{monthlyTrips} 次 × 2</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>月卡费用</span>
              <span>¥{passPlan.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>乘车费用</span>
              <span>¥{(oneWayWithCap * 2 * monthlyTrips).toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold">
              <span>月卡方案总计</span>
              <span className="text-green-600">¥{monthlyCostWithPass.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>无月卡总计</span>
              <span>¥{monthlyCostWithoutPass.toFixed(2)}</span>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-xs font-semibold text-green-600">
                <span>每月节省</span>
                <span>▼ ¥{savings.toFixed(2)}</span>
              </div>
            )}
          </div>

          {breakEvenTrips !== Infinity && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex gap-2">
              <Info size={14} className="text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-700">
                <p className="font-semibold">回本分析</p>
                <p>每月往返 {breakEvenTrips} 次即可回本，当前 {monthlyTrips} 次{monthlyTrips >= breakEvenTrips ? '已超过' : '还差 ' + (breakEvenTrips - monthlyTrips) + ' 次'}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function PassPlanPanel() {
  const { passPlanRecommendations, highlightedRoute, monthlyTrips } = useMetroStore();

  const applicablePlans = passPlanRecommendations.filter((r) => r.applicable);
  const bestPlan = applicablePlans.find((r) => r.isRecommended) || null;

  if (!highlightedRoute || passPlanRecommendations.length === 0) {
    return null;
  }

  const oneWayFare = highlightedRoute.totalFare;
  const monthlyWithoutPass = oneWayFare * 2 * monthlyTrips;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Ticket size={18} className="text-indigo-500" />
          通勤月卡比价
        </h3>
        <span className="text-xs text-slate-500">
          单程 ¥{oneWayFare.toFixed(2)} · {monthlyTrips} 次/月
        </span>
      </div>

      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 mb-4">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-xs text-indigo-600 font-medium mb-0.5">无月卡每月花费</div>
            <div className="text-2xl font-bold text-indigo-700">
              ¥{monthlyWithoutPass.toFixed(2)}
            </div>
          </div>
          {bestPlan && bestPlan.savings > 0 && (
            <div className="text-right">
              <div className="text-xs text-green-600 font-medium mb-0.5">最优方案可省</div>
              <div className="text-2xl font-bold text-green-600">
                ▼ ¥{bestPlan.savings.toFixed(2)}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        {applicablePlans.length > 0 ? (
          applicablePlans.map((rec) => (
            <PassPlanCard
              key={rec.passPlan.id}
              recommendation={rec}
              isBest={rec.isRecommended && rec.savings > 0}
              monthlyTrips={monthlyTrips}
            />
          ))
        ) : (
          <div className="text-center py-8 text-slate-500">
            <Ticket size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">暂无适用的月卡方案</p>
            <p className="text-xs text-slate-400 mt-1">您的路线可能需要换乘多条线路</p>
          </div>
        )}

        {passPlanRecommendations.filter((r) => !r.applicable).length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="text-xs font-semibold text-slate-500 mb-2">不适用的月卡</div>
            <div className="space-y-2">
              {passPlanRecommendations
                .filter((r) => !r.applicable)
                .map((rec) => (
                  <PassPlanCard
                    key={rec.passPlan.id}
                    recommendation={rec}
                    isBest={false}
                    monthlyTrips={monthlyTrips}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
