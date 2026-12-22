#pragma once
#include <iostream>
#include <vector>
#include <memory>
#include <string>
#include <unordered_map>
#include <glm/glm.hpp>
#include "Shader.h"
#include "Mesh.h"
#include "Texture.h"

struct RenderObject {
    Mesh* mesh;
    Shader* shader;
    Texture* diffuse;
    Texture* emissive;
    Texture* roughness;
    glm::vec3 baseColor;
    float specularStrength;
    bool isStar;
    bool isFairyLights;
    bool isDecoration;
};

class Scene {
    public:
        Scene();
        ~Scene() = default;

        void update(float dt);
        void draw(float aspect);

        Scene(const Scene&) = delete;
        Scene& operator=(const Scene&) = delete;

    private:
        Texture* getTexture(const std::string& path);

        std::vector<std::unique_ptr<Shader>> shaders;
        std::vector<std::unique_ptr<Mesh>> meshes;
        std::vector<std::unique_ptr<Texture>> textures;
        std::unordered_map<std::string, Texture*> textureCache;
        std::vector<RenderObject> objects;

        glm::mat4 model;
        glm::vec3 cameraPos;
        glm::vec3 cameraTarget;
        glm::vec3 spotPos;
        float time = 0.0f;
        float spinSpeed = 0.2f;
};
