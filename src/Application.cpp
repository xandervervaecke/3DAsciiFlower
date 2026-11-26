#include "Application.h"


 


Application::Application() {
    init();
}

Application::~Application() {
    cleanup();
}

void init() {
    // Initialize GLFW
    glfwInit();
    glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR, 3);
    glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR, 3);
    glfwWindowHint(GLFW_OPENGL_PROFILE, GLFW_OPENGL_CORE_PROFILE);
    //glfwWindowHint(GLFW_OPENGL_FORWARD_COMPAT, GL_TRUE); -> enkel nodig voor MacOS
    // Create a GLFW window
    window = glfwCreateWindow(1920, 1080, "LearnOpenGL", NULL, NULL);
   

    if (window == NULL)
    {
        std::cout << "Failed to create GLFW window" << std::endl;
        glfwTerminate();
        return -1;
    }
    glfwMakeContextCurrent(window);
    // Initialize GLAD -> function pointers voor opengl
    if (!gladLoadGLLoader((GLADloadproc)glfwGetProcAddress))
    {
        std::cout << "Failed to initialize GLAD" << std::endl;
        return -1;
    }    
    // size of the viewport
    glViewport(0, 0, 1920, 1080);
    glfwSetFramebufferSizeCallback(window, framebuffer_size_callback);  

    scene = Scene();

    return 0;
}

void run(){

    while(!glfwWindowShouldClose(window))
    {
        processInput(window);
        // rendering gebeurt hier
 
        render();
        update();

        //
        glfwSwapBuffers(window);
        glfwPollEvents();    
    }

    glfwTerminate();
    return 0;
}

void render() {
    // rendering gebeurt hier
    drawBaseScene();
    drawWindow();
}

void update() {
    // update scene, nog niet nodig, maar kan later gebruikt worden voor animaties
}
void cleanup() {
    // cleanup resources, nog niet nodig, maar kan later gebruikt worden voor cleanup van GPU resources

}