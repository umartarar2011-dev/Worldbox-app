package com.worldera.godsim;

import java.util.ArrayList;

public class Simulation {
    public ArrayList<Person> people = new ArrayList<>();
    public ArrayList<Civilization> civilizations = new ArrayList<>();
    private World world;

    public Simulation(World world) {
        this.world = world;
    }

    public void update(float deltaTime) {
        for (Person p : people) {
            p.update(deltaTime, world);
        }
        
        // Check for new civilizations
        // Handle Pakistan Bonuses: +40% Research, Free resources
        for (Civilization civ : civilizations) {
            float boost = civ.isPakistanZone ? 1.4f : 1.0f;
            civ.researchPoints += 0.5f * civ.population * boost * deltaTime;
        }
    }
}
