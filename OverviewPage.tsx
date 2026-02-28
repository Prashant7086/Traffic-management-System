// Overview Dashboard
import { Car, AlertTriangle, Activity, TrendingUp, Siren, Clock, Zap, MapPin } from 'lucide-react';
import type { TrafficState } from '../engine/useTrafficSystem';
import type { Junction, Vehicle, Accident } from '../engine/trafficDSA';
import { mergeSort } from '../engine/trafficDSA';

interface OverviewProps {
  state: TrafficState;
  graph: any;
}

const vehicleIcon: Record<string, string> = {
  Car: '🚗', Bus: '🚌', Ambulance: '🚑', FireTruck: '🚒', Police: '🚓',
};

const congestionColor = (c: number): string => {
  if (c > 0.7) return 'hsl(var(--emergency))';
  if (c > 0.4) return 'hsl(var(--warning))';
  return 'hsl(var(--success))';
};

const congestionLabel = (c: number): string => {
  if (c > 0.7) return 'Critical';
  if (c > 0.4) return 'Moderate';
  return 'Clear';
};

const OverviewPage = ({ state, graph }: OverviewProps) => {
  const sortedRoads = mergeSort([...state.roads], (a, b) => b.congestion - a.congestion).slice(0, 6);
  const recentAccidents = state.accidents.filter(a => !a.resolved).slice(0, 3);
  const emergencyVehicles = state.vehicles.filter(v => v.isEmergency && v.active);
  const activeVehicles = state.vehicles.filter(v => v.active);

  const statCards = [
    {
      label: 'Active Vehicles',
      value: state.stats.totalVehicles,
      icon: Car,
      color: 'primary',
      sub: `${state.vehicles.filter(v => !v.active).length} completed routes`,
      glow: 'var(--glow-primary)',
    },
    {
      label: 'Emergency Units',
      value: state.stats.activeEmergencies,
      icon: Siren,
      color: 'emergency',
      sub: emergencyVehicles.map(v => v.type).join(', ') || 'None active',
      glow: 'var(--glow-danger)',
      blink: state.stats.activeEmergencies > 0,
    },
    {
      label: 'Active Accidents',
      value: state.accidents.filter(a => !a.resolved).length,
      icon: AlertTriangle,
      color: 'warning',
      sub: `${state.stats.resolvedAccidents} resolved`,
      glow: 'var(--glow-warning)',
    },
    {
      label: 'Avg Congestion',
      value: `${state.stats.avgCongestion}%`,
      icon: TrendingUp,
      color: state.stats.avgCongestion > 50 ? 'emergency' : state.stats.avgCongestion > 30 ? 'warning' : 'success',
      sub: 'Network-wide average',
      glow: 'var(--glow-accent)',
    },
  ];

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Traffic Control Center</h1>
          <p className="text-muted-foreground text-sm mt-1">Real-time city traffic overview</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
          style={{ background: 'hsl(var(--success)/0.1)', border: '1px solid hsl(var(--success)/0.3)' }}>
          <span className="w-2 h-2 rounded-full animate-pulse bg-success" />
          <span className="text-xs font-semibold text-success">LIVE</span>
          <span className="text-xs text-muted-foreground mono">{new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="stat-card animate-fade-up"
              style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: `hsl(var(--${card.color})/0.15)`, border: `1px solid hsl(var(--${card.color})/0.3)` }}>
                  <Icon className="w-4 h-4" style={{ color: `hsl(var(--${card.color}))` }} />
                </div>
                {card.blink && <span className="emergency-badge animate-blink">ALERT</span>}
              </div>
              <div className="text-2xl font-bold mono mb-1"
                style={{ color: `hsl(var(--${card.color}))`, textShadow: `0 0 15px hsl(var(--${card.color})/0.5)` }}>
                {card.value}
              </div>
              <div className="text-sm font-semibold text-foreground mb-0.5">{card.label}</div>
              <div className="text-xs text-muted-foreground">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Junction Status */}
        <div className="glass-panel p-5 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground">Junction Status</h3>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {state.junctions.map(j => (
              <div key={j.id} className="flex items-center gap-3 py-2 px-3 rounded-lg tr-hover"
                style={{ background: j.hasAccident ? 'hsl(var(--destructive)/0.08)' : 'hsl(var(--muted)/0.5)' }}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    background: j.hasAccident ? 'hsl(var(--destructive)/0.2)' : 'hsl(var(--primary)/0.15)',
                    color: j.hasAccident ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
                    border: `1px solid hsl(var(${j.hasAccident ? '--destructive' : '--primary'})/0.4)`,
                  }}>
                  {j.id.replace('J', '')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{j.name}</div>
                  <div className="text-xs text-muted-foreground">{j.vehicleCount} vehicles</div>
                </div>
                {j.hasAccident && (
                  <span className="text-xs emergency-badge">⚠ Accident</span>
                )}
                {/* Volume bar */}
                <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (j.vehicleCount / 40) * 100)}%`,
                      background: j.vehicleCount > 25 ? 'hsl(var(--emergency))' : j.vehicleCount > 15 ? 'hsl(var(--warning))' : 'hsl(var(--success))',
                    }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Road Congestion (Merge Sorted) */}
        <div className="glass-panel p-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-warning" />
            <h3 className="font-semibold text-foreground">Top Congested Roads</h3>
            <span className="text-xs text-muted-foreground ml-auto">Merge Sorted</span>
          </div>
          <div className="space-y-3">
            {sortedRoads.map((road, i) => {
              const fromName = graph.getJunction(road.from)?.name || road.from;
              const toName = graph.getJunction(road.to)?.name || road.to;
              const pct = Math.round(road.congestion * 100);
              return (
                <div key={`${road.from}-${road.to}-${i}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-foreground font-medium truncate max-w-[180px]">
                      {fromName} → {toName}
                    </span>
                    <span className="text-xs font-bold mono" style={{ color: congestionColor(road.congestion) }}>
                      {pct}% {congestionLabel(road.congestion)}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: congestionColor(road.congestion),
                        boxShadow: road.blocked ? 'var(--glow-danger)' : 'none',
                      }} />
                  </div>
                  {road.blocked && (
                    <span className="text-xs text-destructive">🚫 Road Blocked</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Emergency Queue (Max Heap) */}
        <div className="glass-panel p-5 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <Siren className="w-4 h-4 text-destructive" />
            <h3 className="font-semibold text-foreground">Emergency Priority Queue</h3>
            <span className="text-xs text-muted-foreground ml-auto">Max-Heap DSA</span>
          </div>
          {state.emergencyQueue.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground text-sm">
              <div className="text-2xl mb-2">✅</div>
              No active emergency vehicles
            </div>
          ) : (
            <div className="space-y-2">
              {state.emergencyQueue.map((v, i) => (
                <div key={v.id} className="flex items-center gap-3 p-3 rounded-lg"
                  style={{ background: 'hsl(var(--destructive)/0.08)', border: '1px solid hsl(var(--destructive)/0.25)' }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: 'hsl(var(--destructive))', color: 'hsl(var(--destructive-foreground))' }}>
                    {i + 1}
                  </div>
                  <span className="text-lg">{vehicleIcon[v.type]}</span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-foreground">{v.type} · {v.plate}</div>
                    <div className="text-xs text-muted-foreground">{v.source} → {v.destination}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-destructive">P:{v.priority}</div>
                    <div className="text-xs text-muted-foreground">{v.travelTime}m</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Active Vehicles */}
        <div className="glass-panel p-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-accent" />
            <h3 className="font-semibold text-foreground">Active Vehicles</h3>
            <span className="text-xs px-2 py-0.5 rounded-full font-mono"
              style={{ background: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--primary))' }}>
              HashMap O(1)
            </span>
          </div>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {activeVehicles.slice(0, 8).map(v => (
              <div key={v.id} className="flex items-center gap-3 py-2 px-3 rounded-lg tr-hover"
                style={{ background: 'hsl(var(--muted)/0.5)' }}>
                <span className="text-base">{vehicleIcon[v.type]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground mono">{v.plate}</span>
                    {v.isEmergency && <span className="emergency-badge text-xs">PRIORITY</span>}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {v.source} → {v.destination} ({v.route.length} stops)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-primary">{v.travelTime}m</div>
                  <div className="text-xs text-muted-foreground">{v.speed}km/h</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;
