#include "Texture.h"
#include <stdexcept>

// stb_image is a single-header library: exactly ONE .cpp file must define
// STB_IMAGE_IMPLEMENTATION before including it, so the actual code gets compiled here.
// STBI_WINDOWS_UTF8 lets it open UTF-8 file names on Windows (needed for "igły.png").
#define STB_IMAGE_IMPLEMENTATION
#define STBI_WINDOWS_UTF8
#include <stb_image.h>

Texture::Texture(const std::string& path)
{
    // Images are stored top row first, but OpenGL expects the bottom row first.
    stbi_set_flip_vertically_on_load(true);

    // Always ask for 4 channels (RGBA), so every texture has the same layout.
    // Images without transparency just get alpha = 255 everywhere.
    int width, height, channels;
    unsigned char* pixels = stbi_load(path.c_str(), &width, &height, &channels, 4);
    if (!pixels)
        throw std::runtime_error("Could not load texture: " + path + " (" + stbi_failure_reason() + ")");

    glGenTextures(1, &id);
    glBindTexture(GL_TEXTURE_2D, id);

    // what to do when texture coordinates go outside 0..1: repeat the image
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_REPEAT);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_REPEAT);
    // how to pick a colour when the texture is drawn smaller/bigger than its real size
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR_MIPMAP_LINEAR);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_LINEAR);

    glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA, width, height, 0, GL_RGBA, GL_UNSIGNED_BYTE, pixels);
    glGenerateMipmap(GL_TEXTURE_2D);   // smaller copies of the image, for far-away surfaces

    stbi_image_free(pixels);           // the GPU has its own copy now
    glBindTexture(GL_TEXTURE_2D, 0);
}

Texture::~Texture()
{
    glDeleteTextures(1, &id);
}

void Texture::bind(unsigned int unit) const
{
    glActiveTexture(GL_TEXTURE0 + unit);
    glBindTexture(GL_TEXTURE_2D, id);
}
