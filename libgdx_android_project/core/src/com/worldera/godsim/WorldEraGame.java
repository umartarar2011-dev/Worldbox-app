package com.worldera.godsim;

import com.badlogic.gdx.ApplicationAdapter;
import com.badlogic.gdx.Gdx;
import com.badlogic.gdx.graphics.GL20;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;

public class WorldEraGame extends ApplicationAdapter {
    SpriteBatch batch;
    World world;
    Simulation sim;
    Renderer renderer;
    float timeSpeed = 1.0f;

    @Override
    public void create() {
        batch = new SpriteBatch();
        world = new World(512, 256);
        sim = new Simulation(world);
        renderer = new Renderer(world, sim);
    }

    @Override
    public void render() {
        float dt = Gdx.graphics.getDeltaTime();
        
        // Input processing
        processInput();
        
        // Update simulation
        sim.update(dt * timeSpeed);
        
        // Clear screen
        Gdx.gl.glClearColor(0, 0, 0, 1);
        Gdx.gl.glClear(GL20.GL_COLOR_BUFFER_BIT);
        
        // Render
        renderer.render(batch);
    }

    private void processInput() {
        // Implement touch pan/zoom and tool use
    }

    @Override
    public void dispose() {
        batch.dispose();
    }
}
