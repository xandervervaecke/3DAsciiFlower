#include "Scene.h"
#include "ModelLoader.h"
#include <glm/gtc/matrix_transform.hpp>

Scene::Scene() {

    shaders.push_back(std::make_unique<Shader>("./shaders/model.vert", "./shaders/model.frag"));
    Shader* modelShader = shaders.back().get();

    modelShader->use();
    modelShader->setInt("diffuseMap", 0);
    modelShader->setInt("emissiveMap", 1);
    modelShader->setInt("roughnessMap", 2);

    model = glm::rotate(glm::mat4(1.0f), glm::radians(90.0f), glm::vec3(0.0f, 1.0f, 0.0f));
    cameraPos = glm::vec3(0.0f, 0.05f, 2.7f);
    cameraTarget = glm::vec3(0.0f, 0.0f, 0.0f);
    spotPos = glm::vec3(1.0f, 2.4f, 2.4f);

    auto parts = loadModel("./assets/25k-followers-christmas-special/source/christmas tree.fbx", "decorations", 196.0f);
    for (auto& part : parts) {
        RenderObject obj;
        obj.mesh = part.mesh.get();
        obj.shader = modelShader;
        obj.diffuse = getTexture(part.diffuseTexture);
        obj.emissive = getTexture(part.emissiveTexture);
        obj.roughness = getTexture(part.roughnessTexture);
        obj.baseColor = part.baseColor;
        obj.isStar = part.isStar;
        obj.isFairyLights = part.materialName == "DefaultMaterial";
        obj.isDecoration = part.materialName == "decorations" && !part.isStar;

        if (part.materialName == "decorations")
            obj.specularStrength = 3.0f;
        else if (part.materialName == "gifts")
            obj.specularStrength = 0.5f;
        else
            obj.specularStrength = 0.1f;

        objects.push_back(obj);
        meshes.push_back(std::move(part.mesh));
    }
}

Texture* Scene::getTexture(const std::string& path) {
    if (path.empty())
        return nullptr;

    auto found = textureCache.find(path);
    if (found != textureCache.end())
        return found->second;

    textures.push_back(std::make_unique<Texture>(path));
    Texture* texture = textures.back().get();
    textureCache[path] = texture;
    return texture;
}

void Scene::update(float dt) {
    time += dt;
    model = glm::rotate(glm::mat4(1.0f), glm::radians(90.0f) + time * spinSpeed, glm::vec3(0.0f, 1.0f, 0.0f));
}

void Scene::draw(float aspect) {
    glm::mat4 view = glm::lookAt(cameraPos, cameraTarget, glm::vec3(0.0f, 1.0f, 0.0f));
    glm::mat4 projection = glm::perspective(glm::radians(45.0f), aspect, 0.1f, 100.0f);

    for (const auto& obj : objects) {
        Shader* shader = obj.shader;
        shader->use();

        shader->setMat4("model", model);
        shader->setMat4("view", view);
        shader->setMat4("projection", projection);
        shader->setVec3("cameraPos", cameraPos);

        shader->setVec3("spotPos", spotPos);
        shader->setVec3("spotDir", glm::normalize(glm::vec3(0.0f, -0.1f, 0.0f) - spotPos));
        shader->setFloat("spotInner", glm::cos(glm::radians(14.0f)));
        shader->setFloat("spotOuter", glm::cos(glm::radians(24.0f)));
        shader->setVec3("spotColor", glm::vec3(1.0f, 0.95f, 0.85f) * 1.6f);
        shader->setFloat("ambient", 0.04f);
        shader->setFloat("time", time);

        shader->setInt("hasDiffuseMap", obj.diffuse != nullptr);
        shader->setInt("hasEmissiveMap", obj.emissive != nullptr);
        shader->setInt("hasRoughnessMap", obj.roughness != nullptr);
        shader->setVec3("baseColor", obj.baseColor);
        shader->setFloat("specularStrength", obj.specularStrength);
        shader->setInt("isStar", obj.isStar);
        shader->setInt("isFairyLights", obj.isFairyLights);
        shader->setInt("isDecoration", obj.isDecoration);

        if (obj.diffuse)   obj.diffuse->bind(0);
        if (obj.emissive)  obj.emissive->bind(1);
        if (obj.roughness) obj.roughness->bind(2);

        obj.mesh->draw();
    }
}
