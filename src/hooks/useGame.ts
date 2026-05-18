import { useEffect, useRef, useState } from "react";
import { World } from "../game/World";
import { Simulation } from "../game/Simulation";
import { Renderer } from "../game/Renderer";

export function useGame() {
  const worldRef = useRef<World>(new World());
  const simRef = useRef<Simulation>(new Simulation(worldRef.current));
  const rendererRef = useRef<Renderer>(new Renderer());
  const [stats, setStats] = useState({ population: 0, year: 0, day: 0 });
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    let animationFrame: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      simRef.current.update(dt, speed);
      
      setStats({
        population: simRef.current.people.length,
        year: simRef.current.year,
        day: simRef.current.day
      });

      animationFrame = requestAnimationFrame(loop);
    };

    animationFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrame);
  }, [speed]);

  return {
    world: worldRef.current,
    sim: simRef.current,
    renderer: rendererRef.current,
    stats,
    speed,
    setSpeed
  };
}
