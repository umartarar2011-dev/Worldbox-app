/**
 * Game constants and enums
 */

export const WORLD_WIDTH = 512;
export const WORLD_HEIGHT = 256;
export const TILE_SIZE = 16;
export const MAX_PEOPLE = 10000;

export enum TileType {
  DEEP_OCEAN = 0,
  SHALLOW_OCEAN = 1,
  BEACH = 2,
  GRASSLAND = 3,
  FOREST = 4,
  MOUNTAIN = 5,
  DESERT = 6,
  SNOW = 7,
  JUNGLE = 8,
  RIVER = 9,
  ROAD = 10,
  FARM = 11, // Special sub-types
  MINE = 12
}

export enum Era {
  STONE = 0,
  AGRICULTURE = 1,
  BRONZE = 2,
  IRON = 3,
  GUNPOWDER = 4,
  INDUSTRIAL = 5,
  MODERN = 6,
  FUTURE = 7
}

export const BIOME_COLORS: Record<number, string> = {
  [TileType.DEEP_OCEAN]: "#003366",
  [TileType.SHALLOW_OCEAN]: "#0066cc",
  [TileType.BEACH]: "#f2d2a9",
  [TileType.GRASSLAND]: "#4d9e4d",
  [TileType.FOREST]: "#2d5a27",
  [TileType.MOUNTAIN]: "#6e6e6e",
  [TileType.DESERT]: "#e3c28b",
  [TileType.SNOW]: "#ffffff",
  [TileType.JUNGLE]: "#1b4d3e",
  [TileType.RIVER]: "#4fa3e3",
  [TileType.ROAD]: "#3d3d3d",
  [TileType.FARM]: "#b08d57",
  [TileType.MINE]: "#3a3a3a",
};
