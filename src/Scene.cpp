#include "Scene.h"

Scene::Scene() {
   shaders.push_back(std::make_unique<Shader>("./shaders/triangle.vert", "./shaders/triangle.frag"));
    
    float vertices[] = {
    -0.5f, -0.5f, 0.0f,
     0.5f, -0.5f, 0.0f,
     0.0f,  0.5f, 0.0f
    };  
    auto triangleMesh = std::make_unique<Mesh>(vertices);
    meshes.push_back(std::move(triangle));
}

void Scene::update(float dt) {
    // Update scene logic here
}

void Scene::draw() {
    // Draw all meshes with their respective shaders
    for (const auto& shader : shaders) {
        shader->use();
        for (const auto& mesh : meshes) {
            mesh->draw();
        }
    }
}