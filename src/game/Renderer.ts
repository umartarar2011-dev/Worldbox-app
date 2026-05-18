import { WORLD_WIDTH, WORLD_HEIGHT, TILE_SIZE, BIOME_COLORS, TileType } from "./constants";
import { World } from "./World";
import { Simulation } from "./Simulation";

export class Renderer {
  public camera = { x: WORLD_WIDTH * TILE_SIZE / 2, y: WORLD_HEIGHT * TILE_SIZE / 2, zoom: 0.5 };
  private offscreenCanvas: HTMLCanvasElement;
  private offscreenCtx: CanvasRenderingContext2D;
  private needsFullRedraw = true;

  constructor() {
    this.offscreenCanvas = document.createElement("canvas");
    this.offscreenCanvas.width = WORLD_WIDTH * TILE_SIZE;
    this.offscreenCanvas.height = WORLD_HEIGHT * TILE_SIZE;
    this.offscreenCtx = this.offscreenCanvas.getContext("2d")!;
  }

  public render(ctx: CanvasRenderingContext2D, world: World, sim: Simulation, width: number, height: number) {
    if (this.needsFullRedraw) {
      this.drawFullWorld(world);
      this.needsFullRedraw = false;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    
    // Camera Transform
    ctx.translate(width / 2, height / 2);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    // 1. Draw World Tiles (from cache)
    ctx.drawImage(this.offscreenCanvas, 0, 0);

    // 2. Draw Territory Overlay (Transparent)
    this.renderTerritory(ctx, world, sim);

    // 3. Draw People (if zoom is high enough)
    if (this.camera.zoom >= 0.3) {
      this.renderPeople(ctx, sim);
    }

    ctx.restore();
  }

  private drawFullWorld(world: World) {
    const ctx = this.offscreenCtx;
    for (let y = 0; y < WORLD_HEIGHT; y++) {
      for (let x = 0; x < WORLD_WIDTH; x++) {
        const type = world.getTile(x, y);
        ctx.fillStyle = BIOME_COLORS[type] || "#000";
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  private renderTerritory(ctx: CanvasRenderingContext2D, world: World, sim: Simulation) {
    sim.civilizations.forEach(civ => {
      ctx.fillStyle = civ.color + "44"; // 44 is hex alpha
      for (const idx of civ.territory) {
        const x = idx % WORLD_WIDTH;
        const y = Math.floor(idx / WORLD_WIDTH);
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    });
  }

  private renderPeople(ctx: CanvasRenderingContext2D, sim: Simulation) {
    const size = 4;
    for (const p of sim.people) {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = 1 / this.camera.zoom;
      
      const px = p.x * TILE_SIZE;
      const py = p.y * TILE_SIZE;
      
      ctx.fillRect(px - size/2, py - size/2, size, size);
      ctx.strokeRect(px - size/2, py - size/2, size, size);
    }
  }

  public setNeedsRedraw() {
    this.needsFullRedraw = true;
  }

  public screenToWorld(sx: number, sy: number, width: number, height: number) {
    const wx = (sx - width / 2) / this.camera.zoom + this.camera.x;
    const wy = (sy - height / 2) / this.camera.zoom + this.camera.y;
    return { x: wx / TILE_SIZE, y: wy / TILE_SIZE };
  }
}
