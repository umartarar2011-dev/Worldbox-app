import { Civilization, Person, Building, Point } from "./types";
import { WORLD_WIDTH, WORLD_HEIGHT, TileType, Era, MAX_PEOPLE } from "./constants";
import { World } from "./World";

export class Simulation {
  public people: Person[] = [];
  public civilizations: Map<number, Civilization> = new Map();
  public buildings: Building[] = [];
  public day = 0;
  public year = 0;
  private nextCivId = 0;

  constructor(private world: World) {}

  public update(deltaTime: number, speed: number) {
    const ticks = Math.floor(speed);
    for (let t = 0; t < ticks; t++) {
      this.tick();
    }
  }

  private tick() {
    this.day++;
    if (this.day >= 365) {
      this.day = 0;
      this.year++;
    }

    // Update People
    for (let i = 0; i < this.people.length; i++) {
      this.updatePerson(this.people[i]);
    }

    // Update Civilizations
    this.civilizations.forEach(civ => this.updateCiv(civ));

    // Remove dead people
    this.people = this.people.filter(p => p.health > 0);
  }

  private updatePerson(p: Person) {
    // 1. Hunger
    p.hunger -= 0.01;
    if (p.hunger < 30) {
      this.findFood(p);
    }
    if (p.hunger <= 0) {
        p.health -= 0.1;
        p.hunger = 0;
    }

    // 2. Movement
    if (Math.abs(p.x - p.targetX) < 0.1 && Math.abs(p.y - p.targetY) < 0.1) {
      this.assignTask(p);
    } else {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const speed = (p.speed / 10) * 0.1;
      p.x += (dx / dist) * speed;
      p.y += (dy / dist) * speed;
    }

    // 3. Aging (1 year = 60s at 1x)
    // In our tick system, we'll just check year change
    if (p.age > 80) p.health = 0;
  }

  private findFood(p: Person) {
    // Simple: find nearest farm or random grass
    // For now, just set target to a random grass tile
    p.targetX = Math.max(0, Math.min(WORLD_WIDTH - 1, p.x + (Math.random() - 0.5) * 20));
    p.targetY = Math.max(0, Math.min(WORLD_HEIGHT - 1, p.y + (Math.random() - 0.5) * 20));
    if (this.world.getTile(Math.floor(p.targetX), Math.floor(p.targetY)) === TileType.GRASSLAND) {
        p.hunger += 10;
    }
  }

  private assignTask(p: Person) {
    // Idle wandering or job-specific tasks
    p.targetX = Math.max(0, Math.min(WORLD_WIDTH - 1, p.x + (Math.random() - 0.5) * 10));
    p.targetY = Math.max(0, Math.min(WORLD_HEIGHT - 1, p.y + (Math.random() - 0.5) * 10));
  }

  private updateCiv(civ: Civilization) {
    // Research
    let researchBoost = civ.isPakistanZone ? 1.4 : 1.0;
    civ.researchPoints += 0.1 * civ.population * researchBoost;

    // Resource Generation in Pakistan Zone
    if (civ.isPakistanZone) {
      civ.resources.food += 1;
      civ.resources.iron += 1;
      civ.resources.wood += 1;
    }

    // Era Advancement
    this.checkEraAdvancement(civ);

    // Territory Expansion
    if (this.day % 10 === 0) {
      this.expandTerritory(civ);
    }
  }

  private checkEraAdvancement(civ: Civilization) {
    const thresholds = [0, 100, 500, 2000, 5000, 10000, 50000, 100000];
    const researchReq = [0, 0, 1000, 5000, 15000, 50000, 200000, 1000000];
    
    if (civ.era < Era.FUTURE) {
      if (civ.population >= thresholds[civ.era + 1] && civ.researchPoints >= researchReq[civ.era + 1]) {
        civ.era++;
        console.log(`${civ.name} advanced to Era ${civ.era}`);
      }
    }
  }

  private expandTerritory(civ: Civilization) {
    // Find a random boundary tile and claim an adjacent one
    if (civ.territory.length === 0) return;
    const randIdx = civ.territory[Math.floor(Math.random() * civ.territory.length)];
    const x = randIdx % WORLD_WIDTH;
    const y = Math.floor(randIdx / WORLD_WIDTH);

    const neighbors = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dx, dy] of neighbors) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < WORLD_WIDTH && ny >= 0 && ny < WORLD_HEIGHT) {
        const nIdx = ny * WORLD_WIDTH + nx;
        if (this.world.civOverlay[nIdx] === -1) {
          this.world.civOverlay[nIdx] = civ.id;
          civ.territory.push(nIdx);
          return;
        }
      }
    }
  }

  public spawnPerson(x: number, y: number, civId: number | null = null) {
    if (this.people.length >= MAX_PEOPLE) return;
    
    const p: Person = {
      id: Math.random().toString(36).substr(2, 9),
      x, y,
      targetX: x, targetY: y,
      age: 0,
      health: 100,
      hunger: 100,
      job: "child",
      civId,
      loyalty: 100,
      strength: 1 + Math.random() * 9,
      intelligence: 1 + Math.random() * 9,
      speed: 1 + Math.random() * 9,
      color: civId !== null ? this.civilizations.get(civId)?.color || "#ffffff" : "#ffffff"
    };
    this.people.push(p);
  }

  public spawnCivilization(x: number, y: number, name: string) {
    const id = this.nextCivId++;
    const isPakistanZone = x >= 218 && x <= 262 && y >= 112 && y <= 137;
    
    const civ: Civilization = {
      id,
      name,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      era: Era.STONE,
      population: 0,
      resources: { food: 100, wood: 50, stone: 0, iron: 0, gold: 0, oil: 0, uranium: 0 },
      researchPoints: 0,
      stability: 100,
      govType: "tribe",
      capital: { x, y },
      territory: [],
      isPakistanZone
    };

    // Initial territory
    const idx = y * WORLD_WIDTH + x;
    this.world.civOverlay[idx] = id;
    civ.territory.push(idx);

    this.civilizations.set(id, civ);
    
    // Spawn initial people
    for (let i = 0; i < 10; i++) {
        this.spawnPerson(x + Math.random() * 2, y + Math.random() * 2, id);
    }
    
    return civ;
  }
}
