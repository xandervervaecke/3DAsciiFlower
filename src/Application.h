#include "scene.h"
class Application {
    public:
        Application();
        ~Application();
        void run();
    private:
        void init();
        void render();
        void update();
        void cleanup();

        GLFWwindow* window;
        unsigned Scene scene;   
        //later kan ik hier de ascii shader bij doen
}