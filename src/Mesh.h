#pragma once
#include <vector>
#include <glad/glad.h>

class Mesh {
public:
    // vertices: x,y,z per vertex (position only, for now)
    explicit Mesh(const std::vector<float>& vertices);
    ~Mesh();

    void draw() const;

    Mesh(const Mesh&) = delete;
    Mesh& operator=(const Mesh&) = delete;

private:
    GLuint vao = 0;
    GLuint vbo = 0;
    GLsizei vertexCount = 0;
};
