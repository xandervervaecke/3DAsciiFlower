#include "Application.h"

Application::Application() {
    init();
}

Application::~Application() {
    cleanup();
}


void Application::framebuffer_size_callback(GLFWwindow* window, int width, int height)
{
    glViewport(0, 0, width, height);
}  

void Application::processInput(GLFWwindow *window)
{
    if(glfwGetKey(window, GLFW_KEY_ESCAPE) == GLFW_PRESS)
        glfwSetWindowShouldClose(window, true);
}


void Application::init() {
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
    }
    glfwMakeContextCurrent(window);
    // Initialize GLAD -> function pointers voor opengl
    if (!gladLoadGLLoader((GLADloadproc)glfwGetProcAddress))
    {
        std::cout << "Failed to initialize GLAD" << std::endl; 
    }    
    // size of the viewport
    glViewport(0, 0, 1920, 1080);
    // depth testing: for every pixel, keep only the surface closest to the viewer
    glEnable(GL_DEPTH_TEST);
    glfwSetFramebufferSizeCallback(window, framebuffer_size_callback);  

    scene = std::make_unique<Scene>();

    int width, height;
    glfwGetFramebufferSize(window, &width, &height);
    sceneBuffer = std::make_unique<Framebuffer>(width > 0 ? width : 1, height > 0 ? height : 1);
    ascii = std::make_unique<AsciiRenderer>();
    ascii->setMessage("GOED VOOR 2 NACHTEN DISNEYLAND + TICKETS!   ");

    lastTime = glfwGetTime();
}



void Application::run(){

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
 
}

void Application::render() {
    int width, height;
    glfwGetFramebufferSize(window, &width, &height);
    if (width == 0 || height == 0)
        return;

    sceneBuffer->resize(width, height);
    sceneBuffer->bind();
    glViewport(0, 0, width, height);
    glEnable(GL_DEPTH_TEST);
    glClearColor(0.0f, 0.0f, 0.0f, 0.0f);
    glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);   // also reset the depth info every frame
    scene->draw(static_cast<float>(width) / static_cast<float>(height));
    sceneBuffer->generateMipmaps();

    Framebuffer::unbind();
    glViewport(0, 0, width, height);
    glDisable(GL_DEPTH_TEST);
    glClearColor(0.0f, 0.0f, 0.0f, 1.0f);
    glClear(GL_COLOR_BUFFER_BIT);
    ascii->draw(sceneBuffer->colorTexture(), width, height, time);
}

void Application::update() {
    double now = glfwGetTime();
    float dt = static_cast<float>(now - lastTime);
    lastTime = now;
    time += dt;
    scene->update(dt);
}
void Application::cleanup() {
    ascii.reset();
    sceneBuffer.reset();
    scene.reset();              // delete GL objects while the context still exists
    glfwDestroyWindow(window);
    glfwTerminate();
}