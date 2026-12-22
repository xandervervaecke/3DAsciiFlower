// Web port of the C++ app: render the tree into an offscreen texture,
// then draw that texture as coloured ASCII glyphs on a full-screen quad.
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { modelVert, modelFrag } from './modelShader.js';
import { asciiVert, asciiFrag, makeGlyphAtlas, encodeMessage } from './asciiShader.js';

// ---- settings (same values as the C++ version) -------------------------
const params = new URLSearchParams(location.search);
const MESSAGE = params.get('msg') ?? 'GOED VOOR 2 NACHTEN DISNEYLAND + TICKETS!   ';
const CELL_SIZE = Number(params.get('cell') ?? 8);
const SPIN_SPEED = 0.2;
const STAR_MIN_Y = 196;          // raw FBX units: decoration faces above this are the star

const ASSET_DIR = './25k-followers-christmas-special/';
const MODEL_URL = ASSET_DIR + 'source/' + encodeURIComponent('christmas tree.fbx');
const TEXTURE_DIR = ASSET_DIR + 'textures/';
// Files that exist in assets/.../textures (used for the "<material>_<suffix>.png" fallback,
// like findTexture() in ModelLoader.cpp)
const TEXTURE_FILES = new Set([
  'decorations_Base_color.png', 'decorations_Emissive.png', 'decorations_Roughness.png',
  'gifts_Base_color.png', 'gifts_Roughness.png',
]);

// ---- renderer -----------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);       // 1 cell = 8 real pixels, like the desktop version (and cheap on a Pi)
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

const sceneTarget = new THREE.WebGLRenderTarget(1, 1, {
  minFilter: THREE.LinearMipmapLinearFilter,
  magFilter: THREE.LinearFilter,
  generateMipmaps: true,         // the ASCII pass samples a blurred mip level per cell
  depthBuffer: true,
});

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0.05, 2.7);
camera.lookAt(0, 0, 0);

const scene = new THREE.Scene();
const tree = new THREE.Group();
scene.add(tree);

// ---- uniforms shared by every model material ---------------------------
const spotPos = new THREE.Vector3(1.0, 2.4, 2.4);
const shared = {
  time:      { value: 0 },
  spotPos:   { value: spotPos },
  spotDir:   { value: new THREE.Vector3(0, -0.1, 0).sub(spotPos).normalize() },
  spotInner: { value: Math.cos(THREE.MathUtils.degToRad(14)) },
  spotOuter: { value: Math.cos(THREE.MathUtils.degToRad(24)) },
  spotColor: { value: new THREE.Vector3(1.0, 0.95, 0.85).multiplyScalar(1.6) },
  ambient:   { value: 0.04 },
};

// ---- ASCII pass ---------------------------------------------------------
const { codes, length } = encodeMessage(MESSAGE);
const asciiMaterial = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  vertexShader: asciiVert,
  fragmentShader: asciiFrag,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    sceneTexture:  { value: sceneTarget.texture },
    glyphAtlas:    { value: makeGlyphAtlas() },
    resolution:    { value: new THREE.Vector2() },
    cellSize:      { value: CELL_SIZE },
    sceneLod:      { value: Math.log2(CELL_SIZE) },
    time:          { value: 0 },
    message:       { value: codes },
    messageLength: { value: length },
  },
});
const asciiQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), asciiMaterial);
asciiQuad.frustumCulled = false;
const asciiScene = new THREE.Scene();
asciiScene.add(asciiQuad);

// ---- model loading (port of ModelLoader.cpp) ----------------------------
const textureLoader = new THREE.TextureLoader();
const textureCache = new Map();

function rawTexture(tex) {
  // The C++ version uploads PNGs as plain RGBA (no sRGB decoding): match that.
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function textureFor(fbxTexture, materialName, suffix) {
  if (fbxTexture) return rawTexture(fbxTexture);
  const file = materialName + suffix;
  if (!TEXTURE_FILES.has(file)) return null;
  if (!textureCache.has(file))
    textureCache.set(file, rawTexture(textureLoader.load(TEXTURE_DIR + file)));
  return textureCache.get(file);
}

function makeMaterial(fbxMat, isStar) {
  const name = fbxMat.name;
  const isFairyLights = name === '__DEFAULT';          // Assimp calls this "DefaultMaterial"
  const diffuse = textureFor(fbxMat.map, name, '_Base_color.png');
  const emissive = textureFor(fbxMat.emissiveMap, name, '_Emissive.png');
  const roughness = textureFor(null, name, '_Roughness.png');
  const specularStrength = name === 'decorations' ? 3.0 : name === 'gifts' ? 0.5 : 0.1;

  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: modelVert,
    fragmentShader: modelFrag,
    side: THREE.DoubleSide,
    uniforms: {
      ...shared,
      diffuseMap:       { value: diffuse },
      emissiveMap:      { value: emissive },
      roughnessMap:     { value: roughness },
      hasDiffuseMap:    { value: !!diffuse },
      hasEmissiveMap:   { value: !!emissive },
      hasRoughnessMap:  { value: !!roughness },
      baseColor:        { value: new THREE.Vector3(0.8, 0.8, 0.8) },
      specularStrength: { value: specularStrength },
      isStar:           { value: isStar },
      isFairyLights:    { value: isFairyLights },
      isDecoration:     { value: name === 'decorations' && !isStar },
    },
  });
}

function buildTree(root) {
  // 1. Bake every mesh's transform into its vertices (= aiProcess_PreTransformVertices)
  root.updateMatrixWorld(true);
  const pieces = [];
  const box = new THREE.Box3();
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const geo = (obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone()).applyMatrix4(obj.matrixWorld);
    geo.computeBoundingBox();
    box.union(geo.boundingBox);
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const groups = geo.groups.length ? geo.groups : [{ start: 0, count: geo.attributes.position.count, materialIndex: 0 }];
    for (const g of groups) pieces.push({ geo, start: g.start, count: g.count, mat: mats[g.materialIndex] });
  });

  // 2. Centre and scale so the largest side is 1.8 units
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const scale = 1.8 / Math.max(size.x, size.y, size.z);

  // 3. Group triangles by material (+ star split), so there are only a few draw calls
  const buckets = new Map();
  const bucket = (mat, isStar) => {
    const key = mat.name + (isStar ? '#star' : '');
    if (!buckets.has(key)) buckets.set(key, { mat, isStar, pos: [], nrm: [], uv: [] });
    return buckets.get(key);
  };

  for (const { geo, start, count, mat } of pieces) {
    const P = geo.attributes.position.array;
    const N = geo.attributes.normal?.array;
    const U = geo.attributes.uv?.array;
    const canHaveStar = mat.name === 'decorations';
    for (let t = start; t < start + count; t += 3) {
      const isStar = canHaveStar &&
        P[t * 3 + 1] > STAR_MIN_Y && P[(t + 1) * 3 + 1] > STAR_MIN_Y && P[(t + 2) * 3 + 1] > STAR_MIN_Y;
      const b = bucket(mat, isStar);
      for (let v = t; v < t + 3; ++v) {
        b.pos.push((P[v * 3] - center.x) * scale, (P[v * 3 + 1] - center.y) * scale, (P[v * 3 + 2] - center.z) * scale);
        if (N) b.nrm.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); else b.nrm.push(0, 1, 0);
        if (U) b.uv.push(U[v * 2], U[v * 2 + 1]); else b.uv.push(0, 0);
      }
    }
  }

  for (const b of buckets.values()) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    const mesh = new THREE.Mesh(geo, makeMaterial(b.mat, b.isStar));
    mesh.frustumCulled = false;
    tree.add(mesh);
  }
}

// ---- main loop ----------------------------------------------------------
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  sceneTarget.setSize(size.x, size.y);
  asciiMaterial.uniforms.resolution.value.copy(size);
  camera.aspect = size.x / size.y;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// click or press F for fullscreen (handy on a Pi screen)
const toggleFullscreen = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
addEventListener('dblclick', toggleFullscreen);
addEventListener('keydown', (e) => { if (e.key === 'f') toggleFullscreen(); });

const clock = new THREE.Clock(false);

function frame() {
  const time = clock.getElapsedTime();
  shared.time.value = time;
  asciiMaterial.uniforms.time.value = time;
  tree.rotation.y = THREE.MathUtils.degToRad(90) + time * SPIN_SPEED;

  renderer.setRenderTarget(sceneTarget);
  renderer.clear();
  renderer.render(scene, camera);          // three regenerates the mipmaps afterwards

  renderer.setRenderTarget(null);
  renderer.render(asciiScene, camera);
}

const status = document.getElementById('status');

// Show errors (e.g. shader compile failures) on screen: there's often no devtools on a Pi.
const showError = (msg) => {
  document.body.appendChild(status);
  status.style.color = '#f55';
  status.style.whiteSpace = 'pre-wrap';
  status.textContent = String(msg).slice(0, 2000);
};
const consoleError = console.error.bind(console);
console.error = (...args) => { consoleError(...args); showError(args.join(' ')); };
addEventListener('error', (e) => showError(e.message));
const fbxLoader = new FBXLoader();
fbxLoader.setResourcePath(TEXTURE_DIR);
fbxLoader.load(
  MODEL_URL,
  (root) => {
    buildTree(root);
    status.remove();
    clock.start();                          // the "falling in" animation starts now
    renderer.setAnimationLoop(frame);
  },
  (e) => { if (e.total) status.textContent = `loading... ${Math.round((e.loaded / e.total) * 100)}%`; },
  (err) => { status.textContent = 'failed to load model: ' + err; console.error(err); },
);
