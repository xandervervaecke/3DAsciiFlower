#pragma once
#include <string>
#include <glad/glad.h>

class Shader {
public:
    Shader(const std::string& vertexPath, const std::string& fragmentPath);
    ~Shader();

    void use() const;

    // uniforms: add more as you need them (setVec3, setMat4 with glm, ...)
    void setInt(const std::string& name, int value) const;
    void setFloat(const std::string& name, float value) const;

    GLuint getId() const { return id; }

    Shader(const Shader&) = delete;             // owns a GL handle: no copies
    Shader& operator=(const Shader&) = delete;

private:
    GLuint id = 0;

    static std::string readFile(const std::string& path);
    static GLuint compile(GLenum type, const std::string& source);
};