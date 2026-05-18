/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useGame } from './hooks/useGame';
import { 
  Mountain, 
  Trees, 
  UserPlus, 
  Zap, 
  Play, 
  Pause, 
  FastForward, 
  Flag, 
  Flame, 
  CloudRain,
  Skull,
  Crosshair,
  TrendingUp,
  Map as MapIcon
} from 'lucide-react';
import { TileType, WORLD_WIDTH, WORLD_HEIGHT } from './game/constants';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const { world, sim, renderer, stats, speed, setSpeed } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Terrain');
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [hoveredTile, setHoveredTile] = useState<{x: number, y: number} | null>(null);

  // Animation Loop for Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame: number;
    const render = () => {
      renderer.render(ctx, world, sim, canvas.width, canvas.height);
      frame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(frame);
  }, [world, sim, renderer]);

  // Resize Handler
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      canvasRef.current.width = containerRef.current.clientWidth;
      canvasRef.current.height = containerRef.current.clientHeight;
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handlePointerAction = (e: React.PointerEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    
    const worldPos = renderer.screenToWorld(sx, sy, canvasRef.current.width, canvasRef.current.height);
    const tx = Math.floor(worldPos.x);
    const ty = Math.floor(worldPos.y);
    setHoveredTile({ x: tx, y: ty });

    if (isMouseDown || e.type === 'pointerdown') {
      applyTool(tx, ty);
    }
  };

  const applyTool = (x: number, y: number) => {
    if (x < 0 || x >= WORLD_WIDTH || y < 0 || y >= WORLD_HEIGHT) return;

    switch (selectedTool) {
      case 'Grassland': world.setTile(x, y, TileType.GRASSLAND); renderer.setNeedsRedraw(); break;
      case 'Forest': world.setTile(x, y, TileType.FOREST); renderer.setNeedsRedraw(); break;
      case 'Mountain': world.setTile(x, y, TileType.MOUNTAIN); renderer.setNeedsRedraw(); break;
      case 'Desert': world.setTile(x, y, TileType.DESERT); renderer.setNeedsRedraw(); break;
      case 'Water': world.setTile(x, y, TileType.SHALLOW_OCEAN); renderer.setNeedsRedraw(); break;
      case 'Spawn Person': sim.spawnPerson(x, y); break;
      case 'Spawn Civ': sim.spawnCivilization(x, y, `Empire ${sim.civilizations.size + 1}`); break;
      case 'Meteor': 
        // Destruction logic
        for(let dy = -2; dy <= 2; dy++) {
            for(let dx = -2; dx <= 2; dx++) {
                world.setTile(x + dx, y + dy, TileType.DESERT);
            }
        }
        renderer.setNeedsRedraw();
        break;
      case 'Lightning':
        // Kill people in area
        sim.people = sim.people.filter(p => Math.sqrt((p.x-x)**2 + (p.y-y)**2) > 2);
        break;
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    renderer.camera.zoom = Math.max(0.1, Math.min(4.0, renderer.camera.zoom * factor));
  };

  return (
    <div className="relative w-full h-screen bg-[#111] text-white overflow-hidden font-sans select-none">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 h-14 bg-black/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold tracking-tighter text-blue-400">WORLD ERA</h1>
          <div className="flex gap-4 text-xs font-mono text-white/60">
            <div className="bg-white/5 px-2 py-1 rounded">YEAR: {stats.year} DAY: {stats.day}</div>
            <div className="bg-white/5 px-2 py-1 rounded flex items-center gap-1">
              <UserPlus className="w-3 h-3" /> {stats.population}
            </div>
            <div className="bg-white/5 px-2 py-1 rounded flex items-center gap-1">
              <Flag className="w-3 h-3" /> {sim.civilizations.size}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setSpeed(0)} className={cn("p-2 rounded hover:bg-white/10", speed === 0 && "bg-blue-500/20 text-blue-400")}><Pause size={18}/></button>
          <button onClick={() => setSpeed(1)} className={cn("p-2 rounded hover:bg-white/10", speed === 1 && "bg-blue-500/20 text-blue-400")}><Play size={18}/></button>
          <button onClick={() => setSpeed(10)} className={cn("p-2 rounded hover:bg-white/10", speed === 10 && "bg-blue-500/20 text-blue-400")}><FastForward size={18}/></button>
          <button onClick={() => setSpeed(50)} className={cn("p-2 rounded hover:bg-white/10", speed === 50 && "bg-blue-500/20 text-blue-400")}><TrendingUp size={18}/></button>
        </div>
      </div>

      {/* Main Game Area */}
      <div 
        ref={containerRef}
        className="w-full h-full cursor-crosshair"
        onPointerDown={(e) => { setIsMouseDown(true); handlePointerAction(e); }}
        onPointerUp={() => setIsMouseDown(false)}
        onPointerMove={handlePointerAction}
        onWheel={handleWheel}
      >
        <canvas ref={canvasRef} className="block" />
      </div>

      {/* Bottom Interface */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 z-20">
        {/* Tools Sub-Menu */}
        <div className="flex gap-2 p-2 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-5">
           {getToolsForCategory(selectedCategory).map(tool => (
             <button
               key={tool.name}
               onClick={() => setSelectedTool(tool.name)}
               className={cn(
                 "group relative flex flex-col items-center justify-center w-16 h-16 rounded-xl transition-all",
                 selectedTool === tool.name ? "bg-blue-500 text-white" : "bg-white/5 hover:bg-white/10 text-white/70"
               )}
             >
               {tool.icon}
               <span className="text-[10px] mt-1 font-bold uppercase tracking-widest">{tool.name.split(' ')[0]}</span>
             </button>
           ))}
        </div>

        {/* Category Menu */}
        <div className="flex gap-1 p-1.5 bg-zinc-900 border border-white/5 rounded-full">
          {['Terrain', 'Life', 'Civ', 'Destruction'].map(cat => (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(cat); setSelectedTool(null); }}
              className={cn(
                "px-6 py-2 rounded-full text-xs font-bold transition-all",
                selectedCategory === cat ? "bg-white text-black shadow-lg" : "text-white/40 hover:text-white"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Civilization List */}
      <div className="absolute top-20 right-6 w-64 flex flex-col gap-2 z-20">
        <div className="bg-black/60 backdrop-blur border border-white/10 rounded-xl p-4">
           <h3 className="text-xs font-bold text-white/40 mb-3 uppercase tracking-widest">Global Empires</h3>
           <div className="flex flex-col gap-3">
             {Array.from(sim.civilizations.values()).map(civ => (
               <div key={civ.id} className="flex flex-col gap-1 border-l-2 pl-3" style={{ borderColor: civ.color }}>
                 <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">{civ.name}</span>
                    <span className="text-[10px] bg-white/10 px-1.5 rounded">ERA {civ.era}</span>
                 </div>
                 <div className="flex gap-2 text-[10px] text-white/50">
                    <span>POP: {civ.population}</span>
                    <span>RES: {Math.floor(civ.researchPoints)}</span>
                 </div>
                 {civ.isPakistanZone && <span className="text-[9px] text-yellow-400 font-bold uppercase">Great Civilization Bonus</span>}
               </div>
             ))}
             {sim.civilizations.size === 0 && <div className="text-[10px] text-white/30 italic">No civilizations formed yet...</div>}
           </div>
        </div>
      </div>

      {/* Mini-map / Selected Info */}
      <div className="absolute top-20 left-6 z-20 flex flex-col gap-4">
          <div className="w-48 h-32 bg-black/60 border border-white/10 rounded-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-blue-900 opacity-20" />
              <div className="flex items-center justify-center h-full text-[10px] text-white/40 uppercase font-bold tracking-widest">Radar Active</div>
              {/* Simplified Minimap Logic would go here */}
          </div>
          
          {hoveredTile && (
            <div className="bg-black/60 backdrop-blur border border-white/10 rounded-xl p-3 text-[10px] font-mono leading-relaxed">
              <div className="text-white/40 uppercase mb-1">Observation Log</div>
              <div>COORD: {hoveredTile.x}, {hoveredTile.y}</div>
              <div>TILE: {getTileName(world.getTile(hoveredTile.x, hoveredTile.y))}</div>
              {hoveredTile.x >= 218 && hoveredTile.x <= 262 && hoveredTile.y >= 112 && hoveredTile.y <= 137 && (
                <div className="text-blue-400 mt-1">REGION: South Asia Core</div>
              )}
            </div>
          )}
      </div>
    </div>
  );
}

function getTileName(type: number) {
  return TileType[type] || 'Unknown';
}

function getToolsForCategory(cat: string) {
  switch (cat) {
    case 'Terrain': return [
      { name: 'Grassland', icon: <Trees className="w-6 h-6" /> },
      { name: 'Forest', icon: <Trees className="w-6 h-6 text-green-900" /> },
      { name: 'Mountain', icon: <Mountain className="w-6 h-6" /> },
      { name: 'Desert', icon: <Trees className="w-6 h-6 text-yellow-600" /> },
      { name: 'Water', icon: <CloudRain className="w-6 h-6 text-blue-500" /> },
    ];
    case 'Life': return [
      { name: 'Spawn Person', icon: <UserPlus className="w-6 h-6" /> },
      { name: 'Spawn Animal', icon: <Skull className="w-6 h-6 text-orange-400" /> },
      { name: 'Bless', icon: <TrendingUp className="w-6 h-6 text-yellow-400" /> },
    ];
    case 'Civ': return [
      { name: 'Spawn Civ', icon: <Flag className="w-6 h-6 text-red-500" /> },
      { name: 'Grant Tech', icon: <MapIcon className="w-6 h-6 text-purple-400" /> },
    ];
    case 'Destruction': return [
      { name: 'Meteor', icon: <Flame className="w-6 h-6 text-orange-600" /> },
      { name: 'Lightning', icon: <Zap className="w-6 h-6 text-blue-400" /> },
      { name: 'Plague', icon: <Skull className="w-6 h-6 text-green-500" /> },
    ];
    default: return [];
  }
}

