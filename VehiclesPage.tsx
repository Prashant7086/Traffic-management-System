// Vehicle Management Module
import { useState } from 'react';
import { Car, Plus, Search, Filter, Trash2, Navigation } from 'lucide-react';
import type { TrafficState } from '../engine/useTrafficSystem';
import type { VehicleType, Junction } from '../engine/trafficDSA';
import { VEHICLE_PRIORITY } from '../engine/trafficDSA';

interface VehiclesPageProps {
  state: TrafficState;
  addVehicle: (type: VehicleType, plate: string, src: string, dst: string) => { success: boolean; message: string };
}

const vehicleIcon: Record<string, string> = {
  Car: '🚗', Bus: '🚌', Ambulance: '🚑', FireTruck: '🚒', Police: '🚓',
};

const vehicleTypes: VehicleType[] = ['Car', 'Bus', 'Ambulance', 'FireTruck', 'Police'];

const VehiclesPage = ({ state, addVehicle }: VehiclesPageProps) => {
  const [type, setType] = useState<VehicleType>('Car');
  const [plate, setPlate] = useState('');
  const [source, setSource] = useState('');
  const [dest, setDest] = useState('');
  const [feedback, setFeedback] = useState<{ msg: string; ok: boolean } | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [showForm, setShowForm] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !dest) {
      setFeedback({ msg: 'Please select source and destination junctions.', ok: false });
      return;
    }
    const result = addVehicle(type, plate, source, dest);
    setFeedback({ msg: result.message, ok: result.success });
    if (result.success) {
      setPlate('');
      setSource('');
      setDest('');
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filtered = state.vehicles.filter(v => {
    const matchSearch = !search || v.plate.toLowerCase().includes(search.toLowerCase()) ||
      v.type.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'All' || v.type === filterType;
    return matchSearch && matchType;
  });

  const typeCounts = vehicleTypes.reduce((acc, t) => {
    acc[t] = state.vehicles.filter(v => v.type === t && v.active).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-6 space-y-5 overflow-y-auto h-full">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vehicle Management</h1>
          <p className="text-sm text-muted-foreground">HashMap O(1) lookup · Priority Queue for emergencies</p>
        </div>
        <button
          onClick={() => setShowForm(p => !p)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200"
          style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', boxShadow: 'var(--glow-primary)' }}>
          <Plus className="w-4 h-4" />
          Add Vehicle
        </button>
      </div>

      {/* Type summary */}
      <div className="grid grid-cols-5 gap-3 animate-fade-up">
        {vehicleTypes.map(t => (
          <div key={t} className="stat-card text-center py-3">
            <div className="text-2xl mb-1">{vehicleIcon[t]}</div>
            <div className="text-lg font-bold mono"
              style={{ color: ['Ambulance', 'FireTruck', 'Police'].includes(t) ? 'hsl(var(--destructive))' : 'hsl(var(--primary))' }}>
              {typeCounts[t]}
            </div>
            <div className="text-xs text-muted-foreground">{t}</div>
          </div>
        ))}
      </div>

      {/* Add Vehicle Form */}
      {showForm && (
        <div className="glass-panel p-5 animate-fade-up">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground">Add New Vehicle</h3>
          </div>
          <form onSubmit={handleAdd} className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Type */}
            <div className="lg:col-span-1">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as VehicleType)}
                className="w-full py-2.5 px-3 rounded-lg text-sm outline-none"
                style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                {vehicleTypes.map(t => (
                  <option key={t} value={t}>{vehicleIcon[t]} {t}</option>
                ))}
              </select>
            </div>

            {/* Plate */}
            <div className="lg:col-span-1">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">License Plate</label>
              <input
                value={plate}
                onChange={e => setPlate(e.target.value)}
                placeholder="e.g. XYZ-1234"
                className="w-full py-2.5 px-3 rounded-lg text-sm outline-none mono"
                style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}
              />
            </div>

            {/* Source */}
            <div className="lg:col-span-1">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Source</label>
              <select
                value={source}
                onChange={e => setSource(e.target.value)}
                className="w-full py-2.5 px-3 rounded-lg text-sm outline-none"
                style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                <option value="">Select junction</option>
                {state.junctions.map(j => (
                  <option key={j.id} value={j.id}>{j.id} - {j.name}</option>
                ))}
              </select>
            </div>

            {/* Destination */}
            <div className="lg:col-span-1">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Destination</label>
              <select
                value={dest}
                onChange={e => setDest(e.target.value)}
                className="w-full py-2.5 px-3 rounded-lg text-sm outline-none"
                style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
                <option value="">Select junction</option>
                {state.junctions.filter(j => j.id !== source).map(j => (
                  <option key={j.id} value={j.id}>{j.id} - {j.name}</option>
                ))}
              </select>
            </div>

            {/* Submit */}
            <div className="lg:col-span-1 flex items-end">
              <button type="submit" className="w-full py-2.5 px-4 rounded-lg font-semibold text-sm transition-all duration-200"
                style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', boxShadow: 'var(--glow-primary)' }}>
                🚀 Dispatch
              </button>
            </div>
          </form>

          {feedback && (
            <div className="mt-3 p-3 rounded-lg text-sm"
              style={{
                background: feedback.ok ? 'hsl(var(--success)/0.1)' : 'hsl(var(--destructive)/0.1)',
                border: `1px solid hsl(var(--${feedback.ok ? 'success' : 'destructive'})/0.4)`,
                color: `hsl(var(--${feedback.ok ? 'success' : 'destructive'}))`,
              }}>
              {feedback.ok ? '✅' : '❌'} {feedback.msg}
            </div>
          )}
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex gap-3 animate-fade-up">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by plate or type..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none"
            style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}
          />
        </div>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="py-2.5 px-3 rounded-lg text-sm outline-none"
          style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
          <option value="All">All Types</option>
          {vehicleTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Vehicle Table */}
      <div className="glass-panel overflow-hidden animate-fade-up">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'hsl(var(--muted)/0.8)', borderBottom: '1px solid hsl(var(--border))' }}>
                {['Vehicle', 'Type', 'Route', 'Priority', 'Speed', 'ETA', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No vehicles found</td>
                </tr>
              ) : filtered.map(v => (
                <tr key={v.id} className="tr-hover border-b border-border/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{vehicleIcon[v.type]}</span>
                      <span className="mono font-semibold text-foreground">{v.plate}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{
                        background: v.isEmergency ? 'hsl(var(--destructive)/0.15)' : 'hsl(var(--primary)/0.12)',
                        color: v.isEmergency ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
                      }}>
                      {v.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Navigation className="w-3 h-3" />
                      <span className="truncate max-w-[140px]">{v.source} → {v.destination}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{v.route.length} stops · step {v.routeIndex + 1}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="mono text-xs font-bold"
                      style={{ color: v.priority > 50 ? 'hsl(var(--destructive))' : v.priority > 20 ? 'hsl(var(--warning))' : 'hsl(var(--muted-foreground))' }}>
                      P:{v.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 mono text-xs text-foreground">{v.speed} km/h</td>
                  <td className="px-4 py-3 mono text-xs text-foreground">{v.travelTime} min</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{
                        background: v.active ? 'hsl(var(--success)/0.15)' : 'hsl(var(--muted))',
                        color: v.active ? 'hsl(var(--success))' : 'hsl(var(--muted-foreground))',
                      }}>
                      {v.active ? '● Active' : '✓ Done'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-border/50 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{filtered.length} vehicles shown</span>
          <span className="text-xs mono text-muted-foreground">O(1) HashMap lookup</span>
        </div>
      </div>
    </div>
  );
};

export default VehiclesPage;
