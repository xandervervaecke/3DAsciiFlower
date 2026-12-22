#pragma once
#include <string>
#include <glad/glad.h>

// An image (PNG, JPG, ...) uploaded to the GPU, so shaders can read colours from it.
class Texture {
public:
    // path is UTF-8, so file names like "igły.png" work on Windows too
    explicit Texture(const std::string& path);
    ~Texture();

    // make this texture available to the shader on texture unit 'unit'
    // (the shader's sampler2D uniform must be set to the same number)
    void bind(unsigned int unit) const;

    Texture(const Texture&) = delete;             // owns a GL handle: no copies
    Texture& operator=(const Texture&) = delete;

private:
    GLuint id = 0;
};
