import { create } from 'zustand';
import type { RouteResult, RouteStrategy, TimePeriod, PassPlanRecommendation } from '@/types/metro';
import { findAllRoutes } from '@/lib/pathfinding';
import { calculateAllPassPlanRecommendations, getRouteLinesFromSegments } from '@/lib/passPlan';

interface MetroState {
  startStationId: string | null;
  endStationId: string | null;
  selectedStrategy: RouteStrategy;
  timePeriod: TimePeriod;
  blockedStations: string[];
  routeResults: Map<RouteStrategy, RouteResult | null>;
  highlightedRoute: RouteResult | null;
  isCalculating: boolean;
  error: string | null;
  monthlyTrips: number;
  passPlanRecommendations: PassPlanRecommendation[];
  showPassPlanPanel: boolean;

  setStartStation: (id: string | null) => void;
  setEndStation: (id: string | null) => void;
  setSelectedStrategy: (strategy: RouteStrategy) => void;
  setTimePeriod: (period: TimePeriod) => void;
  toggleBlockedStation: (id: string) => void;
  clearBlockedStations: () => void;
  calculateRoutes: () => void;
  setHighlightedRoute: (route: RouteResult | null) => void;
  setMonthlyTrips: (trips: number) => void;
  calculatePassPlans: () => void;
  setShowPassPlanPanel: (show: boolean) => void;
  resetAll: () => void;
}

export const useMetroStore = create<MetroState>((set, get) => ({
  startStationId: null,
  endStationId: null,
  selectedStrategy: 'shortest-time',
  timePeriod: 'off-peak',
  blockedStations: [],
  routeResults: new Map(),
  highlightedRoute: null,
  isCalculating: false,
  error: null,
  monthlyTrips: 22,
  passPlanRecommendations: [],
  showPassPlanPanel: false,

  setStartStation: (id) => {
    set({ startStationId: id, routeResults: new Map(), highlightedRoute: null, error: null, passPlanRecommendations: [] });
  },

  setEndStation: (id) => {
    set({ endStationId: id, routeResults: new Map(), highlightedRoute: null, error: null, passPlanRecommendations: [] });
  },

  setSelectedStrategy: (strategy) => {
    set({ selectedStrategy: strategy });
    const results = get().routeResults;
    const route = results.get(strategy) ?? null;
    set({ highlightedRoute: route });
    if (route) {
      get().calculatePassPlans();
    } else {
      set({ passPlanRecommendations: [] });
    }
  },

  setTimePeriod: (period) => {
    set({ timePeriod: period, routeResults: new Map(), highlightedRoute: null, passPlanRecommendations: [] });
  },

  toggleBlockedStation: (id) => {
    const { blockedStations } = get();
    const exists = blockedStations.includes(id);
    const newBlocked = exists
      ? blockedStations.filter((s) => s !== id)
      : [...blockedStations, id];
    set({ blockedStations: newBlocked, routeResults: new Map(), highlightedRoute: null, passPlanRecommendations: [] });
  },

  clearBlockedStations: () => {
    set({ blockedStations: [], routeResults: new Map(), highlightedRoute: null, passPlanRecommendations: [] });
  },

  calculateRoutes: () => {
    const { startStationId, endStationId, blockedStations, timePeriod, selectedStrategy } = get();

    if (!startStationId || !endStationId) {
      set({ error: '请先选择起点和终点' });
      return;
    }

    if (startStationId === endStationId) {
      set({ error: '起点和终点不能相同' });
      return;
    }

    set({ isCalculating: true, error: null });

    try {
      const results = findAllRoutes(startStationId, endStationId, blockedStations, timePeriod);

      const hasAnyResult = Array.from(results.values()).some((r) => r !== null);

      if (!hasAnyResult) {
        set({
          isCalculating: false,
          error: '无法找到可用路线，可能存在站点封锁导致路径中断',
          routeResults: new Map(),
          highlightedRoute: null,
        });
        return;
      }

      const highlighted = results.get(selectedStrategy) ?? null;

      set({
        isCalculating: false,
        routeResults: results,
        highlightedRoute: highlighted,
      });

      if (highlighted) {
        get().calculatePassPlans();
      }
    } catch (e) {
      set({
        isCalculating: false,
        error: '路线计算出错，请重试',
      });
    }
  },

  setHighlightedRoute: (route) => {
    set({ highlightedRoute: route });
    if (route) {
      get().calculatePassPlans();
    } else {
      set({ passPlanRecommendations: [] });
    }
  },

  setMonthlyTrips: (trips) => {
    set({ monthlyTrips: trips });
    const { startStationId, endStationId, highlightedRoute } = get();
    if (startStationId && endStationId && highlightedRoute) {
      get().calculatePassPlans();
    }
  },

  calculatePassPlans: () => {
    const { startStationId, endStationId, monthlyTrips, highlightedRoute } = get();

    if (!startStationId || !endStationId || !highlightedRoute) {
      set({ passPlanRecommendations: [] });
      return;
    }

    const routeLines = getRouteLinesFromSegments(highlightedRoute.segments);
    const oneWayFare = highlightedRoute.totalFare;

    const recommendations = calculateAllPassPlanRecommendations({
      startStationId,
      endStationId,
      monthlyTrips,
      oneWayFare,
      routeLines,
    });

    set({ passPlanRecommendations: recommendations, showPassPlanPanel: true });
  },

  setShowPassPlanPanel: (show) => {
    set({ showPassPlanPanel: show });
  },

  resetAll: () => {
    set({
      startStationId: null,
      endStationId: null,
      selectedStrategy: 'shortest-time',
      timePeriod: 'off-peak',
      blockedStations: [],
      routeResults: new Map(),
      highlightedRoute: null,
      isCalculating: false,
      error: null,
      monthlyTrips: 22,
      passPlanRecommendations: [],
      showPassPlanPanel: false,
    });
  },
}));
