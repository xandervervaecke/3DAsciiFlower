#pragma once
#include "Scene.h"
#include "Framebuffer.h"
#include "AsciiRenderer.h"
#include <GLFW/glfw3.h>
#include <glad/glad.h>


class Application {
    public:
        Application();
        ~Application();
        void run();
        
        static void framebuffer_size_callback(GLFWwindow* window, int width, int height);
        void processInput(GLFWwindow *window);
 
    private:
        void init();
        void render();
        void update();
        void cleanup();
        


        GLFWwindow* window;
        std::unique_ptr<Scene> scene;
        std::unique_ptr<Framebuffer> sceneBuffer;
        std::unique_ptr<AsciiRenderer> ascii;
        double lastTime = 0.0;
        float time = 0.0f;
        //later kan ik hier de ascii shader bij doen
};