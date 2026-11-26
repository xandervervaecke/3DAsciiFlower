
cmake_minimum_required(VERSION 3.20)

project(3DAsciiFlower LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(glfw3 CONFIG REQUIRED)
find_package(glad CONFIG REQUIRED)
find_package(OpenGL REQUIRED)

add_executable(3DAsciiFlower
    src/main.cpp
    src/draw.cpp
    src/helper.cpp
)

target_link_libraries(3DAsciiFlower PRIVATE
    glfw
    glad::glad
    OpenGL::GL
)

# Bake the GCC runtime into the exe so it doesn't pick up a mismatched
# libstdc++-6.dll from elsewhere on PATH (e.g. Git's mingw64\bin).
if(MINGW)
    target_link_options(3DAsciiFlower PRIVATE -static-libgcc -static-libstdc++)
endif()

# Copy dependency DLLs (glfw3.dll, ...) next to the exe after each build.
add_custom_command(TARGET 3DAsciiFlower POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        $<TARGET_RUNTIME_DLLS:3DAsciiFlower> $<TARGET_FILE_DIR:3DAsciiFlower>
    COMMAND_EXPAND_LISTS
)
