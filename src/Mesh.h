#pragma once
#include <vector>
#include <glad/glad.h>

class Mesh {
public:
    // vertices: 8 floats per vertex:
    //   x,y,z    position
    //   nx,ny,nz normal (which way the surface faces, for lighting)
    //   u,v      texture coordinate (where in the texture image this vertex is)
    // indices: which vertices form each triangle (3 per triangle)
    Mesh(const std::vector<float>& vertices, const std::vector<unsigned int>& indices);
    ~Mesh();

    void draw() const;

    Mesh(const Mesh&) = delete;
    Mesh& operator=(const Mesh&) = delete;

private:
    GLuint vao = 0;
    GLuint vbo = 0;
    GLuint ebo = 0;
    GLsizei indexCount = 0;
};
