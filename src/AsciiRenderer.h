#pragma once
#include <string>
#include <glad/glad.h>
#include "Shader.h"

class AsciiRenderer {
public:
    AsciiRenderer();
    ~AsciiRenderer();

    void draw(GLuint sceneTexture, int width, int height, float time) const;
    void setMessage(const std::string& text);

    AsciiRenderer(const AsciiRenderer&) = delete;
    AsciiRenderer& operator=(const AsciiRenderer&) = delete;

private:
    Shader shader;
    GLuint vao = 0;
    GLuint glyphTexture = 0;
    float cellSize = 8.0f;
};
