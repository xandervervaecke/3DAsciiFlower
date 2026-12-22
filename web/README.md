# ASCII Christmas tree — web version

Same effect as the C++/OpenGL app, but in the browser with three.js (WebGL2).
No C++ compiler, CMake or vcpkg needed: only Node.js and a browser.
The model and textures come straight from `../assets`, so keep this folder inside the repo.

## Run on the Raspberry Pi (Ubuntu)

```bash
# once: Node 20 (Ubuntu's own apt package can be too old, check with `node -v`, needs 18+)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
cd 3DAsciiFlower/web
npm install                         # once
npm run build                       # creates dist/
npm start                           # serves on http://<pi-ip>:8080
```

Open `http://localhost:8080` on the Pi, or `http://<pi-ip>:8080` from any device on the network.
Double-click or press **F** for fullscreen.

While developing, `npm run dev` gives live reload on port 5173.

Kiosk mode (fullscreen on boot, no browser chrome):

```bash
chromium-browser --kiosk --noerrdialogs http://localhost:8080
```

## Options (URL parameters)

- `?msg=HELLO WORLD!` changes the text on the ornaments (A–Z, 0–9, `. : - + !`, max 64 chars)
- `?cell=12` sets bigger characters (default 8). Bigger is also faster on a slow GPU.

## Files

- `src/main.js`: loads the FBX, builds the scene, runs the render loop (Scene/ModelLoader/Application)
- `src/modelShader.js`: lighting, flickering lights, star/ornament masks (model.vert/.frag)
- `src/asciiShader.js`: glyph font + ASCII post-process (AsciiRenderer + ascii.frag)
