#include <iostream>

#include <glad/glad.h>
#include <GLFW/glfw3.h> 
#include "Application.h"


int main() {
    try {
        Application app;
        app.run();
    } catch (const std::exception& e) {
        std::cerr << e.what() << std::endl;
        return 1;
    }
}


