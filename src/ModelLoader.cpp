#include "ModelLoader.h"
#include <assimp/Importer.hpp>
#include <assimp/scene.h>
#include <assimp/postprocess.h>
#include <algorithm>
#include <cfloat>
#include <filesystem>
#include <stdexcept>

namespace fs = std::filesystem;

static std::string findTexture(const aiMaterial* material, aiTextureType type,
                               const fs::path& textureDir, const std::string& fallbackSuffix)
{
    std::vector<fs::path> candidates;

    aiString texPath;
    if (material->GetTexture(type, 0, &texPath) == AI_SUCCESS)
        candidates.push_back(textureDir / fs::u8path(texPath.C_Str()).filename());

    aiString materialName;
    material->Get(AI_MATKEY_NAME, materialName);
    candidates.push_back(textureDir / fs::u8path(std::string(materialName.C_Str()) + fallbackSuffix));

    for (const fs::path& candidate : candidates)
        if (fs::exists(candidate))
            return candidate.u8string();
    return "";
}

std::vector<ModelPart> loadModel(const std::string& path, const std::string& starMaterial, float starMinY)
{
    Assimp::Importer importer;
    const aiScene* scene = importer.ReadFile(path,
        aiProcess_Triangulate | aiProcess_JoinIdenticalVertices |
        aiProcess_PreTransformVertices | aiProcess_GenSmoothNormals);

    if (!scene || !scene->mRootNode || (scene->mFlags & AI_SCENE_FLAGS_INCOMPLETE))
        throw std::runtime_error("Assimp: " + std::string(importer.GetErrorString()));

    fs::path textureDir = fs::u8path(path).parent_path().parent_path() / "textures";

    aiVector3D min(FLT_MAX), max(-FLT_MAX);
    for (unsigned int m = 0; m < scene->mNumMeshes; ++m) {
        const aiMesh* mesh = scene->mMeshes[m];
        for (unsigned int v = 0; v < mesh->mNumVertices; ++v) {
            const aiVector3D& p = mesh->mVertices[v];
            min.x = std::min(min.x, p.x);  max.x = std::max(max.x, p.x);
            min.y = std::min(min.y, p.y);  max.y = std::max(max.y, p.y);
            min.z = std::min(min.z, p.z);  max.z = std::max(max.z, p.z);
        }
    }
    aiVector3D center = (min + max) * 0.5f;
    aiVector3D size = max - min;
    float scale = 1.8f / std::max({size.x, size.y, size.z});

    std::vector<ModelPart> result;
    for (unsigned int m = 0; m < scene->mNumMeshes; ++m) {
        const aiMesh* mesh = scene->mMeshes[m];
        const bool hasUV = mesh->HasTextureCoords(0);

        std::vector<float> vertices;
        vertices.reserve(mesh->mNumVertices * 8);
        for (unsigned int v = 0; v < mesh->mNumVertices; ++v) {
            aiVector3D p = (mesh->mVertices[v] - center) * scale;
            vertices.push_back(p.x);
            vertices.push_back(p.y);
            vertices.push_back(p.z);

            const aiVector3D& n = mesh->mNormals[v];
            vertices.push_back(n.x);
            vertices.push_back(n.y);
            vertices.push_back(n.z);

            vertices.push_back(hasUV ? mesh->mTextureCoords[0][v].x : 0.0f);
            vertices.push_back(hasUV ? mesh->mTextureCoords[0][v].y : 0.0f);
        }

        const aiMaterial* material = scene->mMaterials[mesh->mMaterialIndex];
        aiString materialName;
        material->Get(AI_MATKEY_NAME, materialName);
        const bool canHaveStar = starMaterial == materialName.C_Str();

        std::vector<unsigned int> bodyIndices;
        std::vector<unsigned int> starIndices;
        for (unsigned int f = 0; f < mesh->mNumFaces; ++f) {
            const aiFace& face = mesh->mFaces[f];
            bool aboveStarLine = canHaveStar;
            for (unsigned int i = 0; i < face.mNumIndices; ++i)
                if (mesh->mVertices[face.mIndices[i]].y <= starMinY)
                    aboveStarLine = false;

            std::vector<unsigned int>& target = aboveStarLine ? starIndices : bodyIndices;
            for (unsigned int i = 0; i < face.mNumIndices; ++i)
                target.push_back(face.mIndices[i]);
        }

        aiColor3D diffuse(0.8f, 0.8f, 0.8f);
        material->Get(AI_MATKEY_COLOR_DIFFUSE, diffuse);

        auto makePart = [&](const std::vector<unsigned int>& indices, bool isStar) {
            ModelPart part;
            part.mesh = std::make_unique<Mesh>(vertices, indices);
            part.materialName = materialName.C_Str();
            part.diffuseTexture   = findTexture(material, aiTextureType_DIFFUSE,           textureDir, "_Base_color.png");
            part.emissiveTexture  = findTexture(material, aiTextureType_EMISSIVE,          textureDir, "_Emissive.png");
            part.roughnessTexture = findTexture(material, aiTextureType_DIFFUSE_ROUGHNESS, textureDir, "_Roughness.png");
            part.baseColor = glm::vec3(diffuse.r, diffuse.g, diffuse.b);
            part.isStar = isStar;
            result.push_back(std::move(part));
        };

        if (!bodyIndices.empty()) makePart(bodyIndices, false);
        if (!starIndices.empty()) makePart(starIndices, true);
    }
    return result;
}
