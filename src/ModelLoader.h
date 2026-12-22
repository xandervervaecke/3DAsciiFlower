#pragma once
#include <memory>
#include <string>
#include <vector>
#include <glm/glm.hpp>
#include "Mesh.h"

struct ModelPart {
    std::unique_ptr<Mesh> mesh;
    std::string materialName;
    std::string diffuseTexture;
    std::string emissiveTexture;
    std::string roughnessTexture;
    glm::vec3 baseColor;
    bool isStar = false;
};

std::vector<ModelPart> loadModel(const std::string& path, const std::string& starMaterial, float starMinY);
