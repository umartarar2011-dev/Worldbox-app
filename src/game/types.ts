import { Era, TileType } from "./constants";

export interface Point {
  x: number;
  y: number;
}

export interface Person {
  id: string;
  x: number; // World tile units
  y: number;
  targetX: number;
  targetY: number;
  age: number;
  health: number;
  hunger: number;
  job: string;
  civId: number | null;
  loyalty: number;
  strength: number;
  intelligence: number;
  speed: number;
  color: string;
}

export interface Civilization {
  id: number;
  name: string;
  color: string;
  era: Era;
  population: number;
  resources: {
    food: number;
    wood: number;
    stone: number;
    iron: number;
    gold: number;
    oil: number;
    uranium: number;
  };
  researchPoints: number;
  stability: number;
  govType: string;
  capital: Point;
  territory: number[]; // Tile indices
  isPakistanZone: boolean;
}

export interface Building {
  id: string;
  x: number;
  y: number;
  type: string;
  health: number;
  civId: number;
  level: number;
}

export interface GameState {
  worldData: Uint8Array; // Stores TileType IDs
  people: Person[];
  civilizations: Map<number, Civilization>;
  buildings: Building[];
  time: number; // In-game ticks
  year: number;
  day: number;
  timeSpeed: number;
}
