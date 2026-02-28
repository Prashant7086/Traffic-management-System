// Route Finder - User Dashboard with Graph Visualization
import { useState, useRef, useEffect } from 'react';
import { Route, Navigation, Clock, Gauge, Search, Info } from 'lucide-react';
import type { TrafficState } from '../engine/useTrafficSystem';
import type { Junction, Road } from '../engine/trafficDSA';

interface RoutePageProps {
  state: TrafficState;
  findRoute: (src: string, dst: string) => { path: string[]; distance: number; time: number };
  graph: any;
}

const RoutePage = ({ state, findRoute, graph }: RoutePageProps) => {
  const [source, setSource] = useState('');
  const [dest, setDest] = useState('');
  const [result, setResult] = useState<{ path: string[]; distance: number; time: number } | null>(null);
  const [searched, setSearched] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFind = (e: React.FormEvent) => {
    e.preventDefault();
    if (!source || !dest || source === dest) return;
    const r = findRoute(source, dest);
    setResult(r);
    setSearched(true);
  };

  // Draw graph on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const junctions = state.junctions;
    const roads = state.roads;

    // Scale junctions to canvas
    const padding = 50;
    const allX = junctions.map(j => j.x);
    const allY = junctions.map(j => j.y);
    const minX = Math.min(...allX), maxX = Math.max(...allX);
    const minY = Math.min(...allY), maxY = Math.max(...allY);
    const scaleX = (width - padding * 2) / (maxX - minX || 1);
    const scaleY = (height - padding * 2) / (maxY - minY || 1);

    const px = (x: number) => padding + (x - minX) * scaleX;
    const py = (y: number) => padding + (y - minY) * scaleY;

    const routeSet = new Set<string>();
    if (result && result.path.length > 1) {
      for (let i = 0; i < result.path.length - 1; i++) {
        routeSet.add(`${result.path[i]}-${result.path[i + 1]}`);
        routeSet.add(`${result.path[i + 1]}-${result.path[i]}`);
      }
    }

    // Draw roads
    roads.forEach(road => {
      const from = junctions.find(j => j.id === road.from);
      const to = junctions.find(j => j.id === road.to);
      if (!from || !to) return;

      const isOnRoute = routeSet.has(`${road.from}-${road.to}`);
      const x1 = px(from.x), y1 = py(from.y), x2 = px(to.x), y2 = py(to.y);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);

      if (road.blocked) {
        ctx.strokeStyle = 'hsl(0, 85%, 60%)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
      } else if (isOnRoute) {
        ctx.strokeStyle = 'hsl(195, 100%, 50%)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([]);
      } else {
        const c = road.congestion;
        const alpha = 0.25 + c * 0.4;
        ctx.strokeStyle = c > 0.6
          ? `rgba(255,80,80,${alpha})`
          : c > 0.35
            ? `rgba(255,180,50,${alpha})`
            : `rgba(50,200,150,${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw arrow direction
      if (isOnRoute) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const angle = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - 8 * Math.cos(angle - 0.4), my - 8 * Math.sin(angle - 0.4));
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - 8 * Math.cos(angle + 0.4), my - 8 * Math.sin(angle + 0.4));
        ctx.strokeStyle = 'hsl(195, 100%, 50%)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Congestion label on road
      const cPct = Math.round(road.congestion * 100);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      ctx.font = '9px JetBrains Mono';
      ctx.fillStyle = 'rgba(150, 170, 200, 0.7)';
      ctx.fillText(`${cPct}%`, mx + 3, my - 3);
    });

    // Draw junctions
    junctions.forEach(j => {
      const x = px(j.x), y = py(j.y);
      const isOnRoute = result?.path.includes(j.id) || false;
      const isSource = result?.path[0] === j.id;
      const isDest = result?.path[result.path.length - 1] === j.id;

      // Glow for route nodes
      if (isOnRoute) {
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, 18);
        grad.addColorStop(0, 'rgba(0, 200, 255, 0.3)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(x, y, isOnRoute ? 12 : 9, 0, Math.PI * 2);

      if (j.hasAccident) {
        ctx.fillStyle = 'hsl(0, 85%, 30%)';
        ctx.strokeStyle = 'hsl(0, 85%, 60%)';
      } else if (isSource) {
        ctx.fillStyle = 'hsl(160, 100%, 20%)';
        ctx.strokeStyle = 'hsl(160, 100%, 45%)';
      } else if (isDest) {
        ctx.fillStyle = 'hsl(195, 100%, 20%)';
        ctx.strokeStyle = 'hsl(195, 100%, 50%)';
      } else if (isOnRoute) {
        ctx.fillStyle = 'hsl(195, 80%, 25%)';
        ctx.strokeStyle = 'hsl(195, 100%, 60%)';
      } else {
        ctx.fillStyle = 'hsl(220, 18%, 16%)';
        ctx.strokeStyle = 'hsl(220, 15%, 30%)';
      }

      ctx.lineWidth = isOnRoute ? 2 : 1;
      ctx.fill();
      ctx.stroke();

      // Label
      ctx.font = `bold ${isOnRoute ? '10px' : '9px'} JetBrains Mono`;
      ctx.fillStyle = isOnRoute ? 'hsl(195, 100%, 80%)' : 'hsl(215, 15%, 60%)';
      ctx.textAlign = 'center';
      ctx.fillText(j.id, x, y + 3.5);

      // Name below
      ctx.font = '8px Space Grotesk';
      ctx.fillStyle = isOnRoute ? 'rgba(0,220,255,0.9)' : 'rgba(130,150,180,0.6)';
      ctx.fillText(j.name.split(' ')[0], x, y + 20);
    });

  }, [state.junctions, state.roads, result]);

  return (
    <div className="p-6 space-y-5 overflow-y-auto h-full">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-bold text-foreground">Route Finder</h1>
        <p className="text-sm text-muted-foreground">Dijkstra's Algorithm · Shortest + Least Congested Path</p>
      </div>

      {/* Algorithm info */}
      <div className="p-4 rounded-xl animate-fade-up flex items-start gap-3"
        style={{ background: 'hsl(var(--accent)/0.08)', border: '1px solid hsl(var(--accent)/0.25)' }}>
        <Info className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
        <div className="text-xs text-foreground/80">
          <span className="font-bold text-accent">DSA: Dijkstra's Algorithm</span>
          {' '}— Edge weight = distance × (1 + congestion × 3). Blocked roads have ∞ weight.
          Graph represented as Adjacency List. Time complexity: O((V + E) log V).
          Route recalculates automatically when accidents are reported.
        </div>
      </div>

      {/* Search form */}
      <form onSubmit={handleFind} className="glass-panel p-5 animate-fade-up">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Source Junction</label>
            <select
              value={source}
              onChange={e => setSource(e.target.value)}
              className="w-full py-2.5 px-3 rounded-lg text-sm outline-none"
              style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
              <option value="">Select source...</option>
              {state.junctions.map(j => (
                <option key={j.id} value={j.id}>{j.id} - {j.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Destination</label>
            <select
              value={dest}
              onChange={e => setDest(e.target.value)}
              className="w-full py-2.5 px-3 rounded-lg text-sm outline-none"
              style={{ background: 'hsl(var(--input))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))' }}>
              <option value="">Select destination...</option>
              {state.junctions.filter(j => j.id !== source).map(j => (
                <option key={j.id} value={j.id}>{j.id} - {j.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full py-2.5 px-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200"
              style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', boxShadow: 'var(--glow-primary)' }}>
              <Search className="w-4 h-4" />
              Find Optimal Route
            </button>
          </div>
        </div>

        {/* Result */}
        {searched && result && (
          <div className="mt-4 p-4 rounded-xl"
            style={{ background: result.path.length > 1 ? 'hsl(var(--success)/0.08)' : 'hsl(var(--destructive)/0.08)',
              border: `1px solid hsl(var(--${result.path.length > 1 ? 'success' : 'destructive'})/0.3)` }}>
            {result.path.length > 1 ? (
              <>
                <div className="flex items-center gap-6 mb-3">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-success" />
                    <span className="text-sm font-bold text-success">Route Found!</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1 text-foreground">
                      <Gauge className="w-3.5 h-3.5 text-primary" />
                      <span className="mono font-bold">{result.distance}</span>
                      <span className="text-muted-foreground">km</span>
                    </span>
                    <span className="flex items-center gap-1 text-foreground">
                      <Clock className="w-3.5 h-3.5 text-warning" />
                      <span className="mono font-bold">{result.time}</span>
                      <span className="text-muted-foreground">min</span>
                    </span>
                    <span className="text-muted-foreground text-xs">{result.path.length} stops</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {result.path.map((jId, idx) => {
                    const junc = state.junctions.find(j => j.id === jId);
                    return (
                      <div key={jId} className="flex items-center gap-1">
                        <div className="px-3 py-1.5 rounded-lg text-xs font-bold"
                          style={{
                            background: idx === 0 ? 'hsl(var(--success)/0.2)' : idx === result.path.length - 1 ? 'hsl(var(--primary)/0.2)' : 'hsl(var(--muted))',
                            border: `1px solid hsl(var(--${idx === 0 ? 'success' : idx === result.path.length - 1 ? 'primary' : 'border'})/0.5)`,
                            color: idx === 0 ? 'hsl(var(--success))' : idx === result.path.length - 1 ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                          }}>
                          <span className="font-bold">{jId}</span>
                          <span className="font-normal ml-1 opacity-70">{junc?.name?.split(' ')[0]}</span>
                        </div>
                        {idx < result.path.length - 1 && (
                          <span className="text-primary text-xs">→</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-destructive">
                <span>🚫</span>
                <span className="text-sm font-semibold">No path available — all routes may be blocked.</span>
              </div>
            )}
          </div>
        )}
      </form>

      {/* Graph Visualization */}
      <div className="glass-panel p-5 animate-fade-up">
        <div className="flex items-center gap-2 mb-4">
          <Route className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-foreground">City Road Network</h3>
          <div className="ml-auto flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-success inline-block" /> Clear</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-warning inline-block" /> Moderate</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-destructive inline-block" /> Critical</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-primary inline-block" /> Route</span>
          </div>
        </div>
        <canvas
          ref={canvasRef}
          width={800}
          height={440}
          className="w-full rounded-xl"
          style={{ background: 'hsl(var(--muted)/0.3)', border: '1px solid hsl(var(--border))' }}
        />
        <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
          <span>⬤ <span className="text-success">Source</span></span>
          <span>⬤ <span className="text-primary">Destination</span></span>
          <span>⬤ <span style={{ color: 'hsl(var(--destructive))' }}>Accident</span></span>
          <span className="ml-auto mono">{state.junctions.length} junctions · {state.roads.length} roads · Adjacency List</span>
        </div>
      </div>
    </div>
  );
};

export default RoutePage;
