#include <glad/glad.h>
#include <GLFW/glfw3.h>
#include "helpers.h"

#include <iostream>
#include <fstream>
#include <sstream>
#include <string>



void drawWindow()
{
   float vertices[] = {
    -0.5f, -0.5f, 0.0f,
     0.5f, -0.5f, 0.0f,
     0.0f,  0.5f, 0.0f
    };  

    unsigned int VBO;
    glGenBuffers(1, &VBO);  
    glBindBuffer(GL_ARRAY_BUFFER, VBO);  
    glBufferData(GL_ARRAY_BUFFER, sizeof(vertices), vertices, GL_STATIC_DRAW);

    const std::string shaderPath = "./shaders/triangle.vert";
    const std::string fragmentShaderPath = "./shaders/triangle.frag";
    loadShaderFromFiles(shaderPath,fragmentShaderPath)

    //attach shader
    unsigned int shaderProgram;
    shaderProgram = glCreateProgram();

    glAttachShader(shaderProgram, vertexShader);
    glAttachShader(shaderProgram, fragmentShader);
    glLinkProgram(shaderProgram);
    glUseProgram(shaderProgram);
    glDeleteShader(vertexShader);
    glDeleteShader(fragmentShader);  
    


};
void drawBaseScene()
{
    glClearColor(0.2f, 0.3f, 0.3f, 1.0f);
    glClear(GL_COLOR_BUFFER_BIT);
}


