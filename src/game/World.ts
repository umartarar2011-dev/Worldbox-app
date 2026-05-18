import { createNoise2D } from "simplex-noise";
import { TileType, WORLD_WIDTH, WORLD_HEIGHT, BIOME_COLORS } from "./constants";

export class World {
  public tiles: Uint8Array;
  public civOverlay: Int32Array; // -1 for none, civId otherwise
  private noise2D: (x: number, y: number) => number;

  constructor() {
    this.tiles = new Uint8Array(WORLD_WIDTH * WORLD_HEIGHT);
    this.civOverlay = new Int32Array(WORLD_WIDTH * WORLD_HEIGHT).fill(-1);
    this.noise2D = createNoise2D();
    this.generate();
  }

  private generate() {
    const heightMap = new Float32Array(WORLD_WIDTH * WORLD_HEIGHT);
    const tempMap = new Float32Array(WORLD_WIDTH * WORLD_HEIGHT);

    // Initial Noise Pass
    for (let y = 0; y < WORLD_HEIGHT; y++) {
      for (let x = 0; x < WORLD_WIDTH; x++) {
        const idx = y * WORLD_WIDTH + x;
        
        // Layered noise for terrain
        const nx = x / 100;
        const ny = y / 100;
        let h = 1.0 * this.noise2D(nx, ny) + 
                0.5 * this.noise2D(nx * 2, ny * 2) + 
                0.25 * this.noise2D(nx * 4, ny * 4);
        h = (h + 1) / 2; // Normalize to 0-1
        heightMap[idx] = h;

        // Temperature (latitude based + noise)
        const lat = Math.abs(y - WORLD_HEIGHT / 2) / (WORLD_HEIGHT / 2); // 0 at equator, 1 at poles
        const t = 1.0 - lat + 0.1 * this.noise2D(x / 50, y / 50);
        tempMap[idx] = t;

        // Biome Assignment
        if (h < 0.3) this.tiles[idx] = TileType.DEEP_OCEAN;
        else if (h < 0.35) this.tiles[idx] = TileType.SHALLOW_OCEAN;
        else if (h < 0.38) this.tiles[idx] = TileType.BEACH;
        else if (h < 0.7) {
            if (t > 0.8) this.tiles[idx] = TileType.JUNGLE;
            else if (t < 0.3) this.tiles[idx] = TileType.SNOW;
            else if (t < 0.5) this.tiles[idx] = TileType.DESERT;
            else this.tiles[idx] = TileType.GRASSLAND;
        }
        else if (h < 0.85) this.tiles[idx] = TileType.FOREST;
        else if (h < 0.95) this.tiles[idx] = TileType.MOUNTAIN;
        else this.tiles[idx] = TileType.SNOW;
      }
    }

    this.applyGeopoliticalDetails();
  }

  /**
   * Hardcoded details for South Asia as requested
   * Target Zone approx: X=3500-4200, Y=1800-2200 (Pixel)
   * In tiles (16px): X=218-262, Y=112-137
   */
  private applyGeopoliticalDetails() {
    const xStart = 218;
    const xEnd = 262;
    const yStart = 112;
    const yEnd = 137;

    for (let y = yStart; y < yEnd; y++) {
      for (let x = xStart; x < xEnd; x++) {
        const idx = y * WORLD_WIDTH + x;

        // Punjab Zone: Super fertile
        if (x >= 225 && x <= 237 && y >= 118 && y <= 125) {
          this.tiles[idx] = TileType.GRASSLAND;
        }

        // Thar Desert
        if (x >= 231 && x <= 243 && y >= 121 && y <= 128) {
          this.tiles[idx] = TileType.DESERT;
        }
      }
    }

    // Indus River: Hardcoded path (approx coordinates)
    this.drawRiver([
      { x: 225, y: 118 }, // Range
      { x: 228, y: 122 }, // Punjab
      { x: 232, y: 130 }, // Sindh
      { x: 240, y: 134 }, // Coast Karachi
    ]);

    // Ganges River
    this.drawRiver([
      { x: 250, y: 115 }, // Himalayas
      { x: 255, y: 125 }, // Bengal
      { x: 262, y: 128 }, // Delta
    ]);
  }

  private drawRiver(points: { x: number; y: number }[]) {
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      
      // Simple Bresenham-like line for rivers
      let cx = p1.x;
      let cy = p1.y;
      while (cx !== p2.x || cy !== p2.y) {
        const idx = cy * WORLD_WIDTH + cx;
        this.tiles[idx] = TileType.RIVER;
        if (cx < p2.x) cx++; else if (cx > p2.x) cx--;
        if (cy < p2.y) cy++; else if (cy > p2.y) cy--;
      }
    }
  }

  public getTile(x: number, y: number): number {
    if (x < 0 || x >= WORLD_WIDTH || y < 0 || y >= WORLD_HEIGHT) return TileType.DEEP_OCEAN;
    return this.tiles[y * WORLD_WIDTH + x];
  }

  public setTile(x: number, y: number, type: TileType) {
    if (x < 0 || x >= WORLD_WIDTH || y < 0 || y >= WORLD_HEIGHT) return;
    this.tiles[y * WORLD_WIDTH + x] = type;
  }
}
