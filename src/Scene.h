#pragma once
#include <iostream>
#include <vector>
#include <memory>
#include "Shader.h"
#include "Mesh.h"
class Scene {
    public:
        Scene();
        ~Scene() = default;

        void update(float dt);
        void draw();

        // a scene owns GPU resources, so copying it would double-delete them
        Scene(const Scene&) = delete;
        Scene& operator=(const Scene&) = delete;


    private:
        std::vector<std::unique_ptr<Shader>> shaders;
        std::vector<std::unique_ptr<Mesh>> meshes;

};