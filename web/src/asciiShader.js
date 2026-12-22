// Port of shaders/ascii.frag plus the glyph atlas from src/AsciiRenderer.cpp.
import * as THREE from 'three';

const GLYPH_SIZE = 8;
const MAX_MESSAGE = 64;

// 5x7 bitmaps; first 10 entries are the brightness ramp " .:-=+*#%@".
const GLYPHS = [
  [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000],
  [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b01100, 0b01100],
  [0b00000, 0b01100, 0b01100, 0b00000, 0b01100, 0b01100, 0b00000],
  [0b00000, 0b00000, 0b00000, 0b01110, 0b00000, 0b00000, 0b00000],
  [0b00000, 0b00000, 0b11111, 0b00000, 0b11111, 0b00000, 0b00000],
  [0b00000, 0b00100, 0b00100, 0b11111, 0b00100, 0b00100, 0b00000],
  [0b00000, 0b10101, 0b01110, 0b11111, 0b01110, 0b10101, 0b00000],
  [0b01010, 0b01010, 0b11111, 0b01010, 0b11111, 0b01010, 0b01010],
  [0b11001, 0b11010, 0b00010, 0b00100, 0b01000, 0b01011, 0b10011],
  [0b01110, 0b10001, 0b10111, 0b10101, 0b10110, 0b10000, 0b01111],
  // lowercase i l o v e y u  (for "iloveyou" on the star)
  [0b00100, 0b00000, 0b01100, 0b00100, 0b00100, 0b00100, 0b01110],
  [0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  [0b00000, 0b00000, 0b01110, 0b10001, 0b10001, 0b10001, 0b01110],
  [0b00000, 0b00000, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  [0b00000, 0b00000, 0b01110, 0b10001, 0b11111, 0b10000, 0b01110],
  [0b00000, 0b10001, 0b10001, 0b01111, 0b00001, 0b10001, 0b01110],
  [0b00000, 0b00000, 0b10001, 0b10001, 0b10001, 0b10011, 0b01101],
  // A-Z
  [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110],
  [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110],
  [0b11100, 0b10010, 0b10001, 0b10001, 0b10001, 0b10010, 0b11100],
  [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111],
  [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000],
  [0b01110, 0b10001, 0b10000, 0b10111, 0b10001, 0b10001, 0b01111],
  [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  [0b01110, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  [0b00111, 0b00010, 0b00010, 0b00010, 0b00010, 0b10010, 0b01100],
  [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001],
  [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111],
  [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  [0b10001, 0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001],
  [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000],
  [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101],
  [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  [0b01111, 0b10000, 0b10000, 0b01110, 0b00001, 0b00001, 0b11110],
  [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b10101, 0b01010],
  [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100],
  [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111],
  // 0-9
  [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110],
  [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0b01000, 0b11111],
  [0b11111, 0b00010, 0b00100, 0b00010, 0b00001, 0b10001, 0b01110],
  [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
  [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  // !
  [0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00000, 0b00100],
];

const FIRST_LETTER = 17;
const FIRST_DIGIT = FIRST_LETTER + 26;
const EXCLAMATION = FIRST_DIGIT + 10;

function glyphFor(c) {
  c = c.toUpperCase();
  if (c >= 'A' && c <= 'Z') return FIRST_LETTER + (c.charCodeAt(0) - 65);
  if (c >= '0' && c <= '9') return FIRST_DIGIT + (c.charCodeAt(0) - 48);
  return { '.': 1, ':': 2, '-': 3, '+': 5, '!': EXCLAMATION }[c] ?? 0;
}

export function makeGlyphAtlas() {
  const width = GLYPHS.length * GLYPH_SIZE;
  const pixels = new Uint8Array(width * GLYPH_SIZE);
  GLYPHS.forEach((rows, g) => {
    for (let row = 0; row < 7; ++row)
      for (let col = 0; col < 5; ++col)
        if (rows[row] & (1 << (4 - col)))
          pixels[row * width + g * GLYPH_SIZE + col + 1] = 255;
  });
  const tex = new THREE.DataTexture(pixels, width, GLYPH_SIZE, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}

// Returns { codes: number[64], length }
export function encodeMessage(text) {
  const codes = [...text].slice(0, MAX_MESSAGE).map(glyphFor);
  if (codes.length === 0) codes.push(0);
  const length = codes.length;
  while (codes.length < MAX_MESSAGE) codes.push(0);
  return { codes, length };
}

export const asciiVert = /* glsl */ `
void main()
{
    gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const asciiFrag = /* glsl */ `
out vec4 FragColor;

uniform sampler2D sceneTexture;
uniform sampler2D glyphAtlas;
uniform vec2 resolution;
uniform float cellSize;
uniform float sceneLod;
uniform float time;
uniform int message[64];
uniform int messageLength;

const int RAMP_LENGTH = 10;
const float TICKER_SPEED = 4.0;
const int WORD[8] = int[8](10, 11, 12, 13, 14, 15, 12, 16);

const float LOAD_DURATION = 1.5;

float hash(vec2 p)
{
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float glyphPixel(int glyph, vec2 local)
{
    ivec2 texel = ivec2(int(local.x * 8.0), int((1.0 - local.y) * 8.0));
    texel = clamp(texel, ivec2(0), ivec2(7));
    return texelFetch(glyphAtlas, ivec2(glyph * 8 + texel.x, texel.y), 0).r;
}

void main()
{
    vec2 cell = floor(gl_FragCoord.xy / cellSize);
    vec2 cells = ceil(resolution / cellSize);
    vec2 local = (gl_FragCoord.xy - cell * cellSize) / cellSize;
    vec2 sceneUV = (cell + 0.5) * cellSize / resolution;

    vec4 scene = textureLod(sceneTexture, sceneUV, sceneLod);
    vec3 color = scene.rgb;

    float bestChroma = 0.0;
    vec3 bestColor = vec3(0.0);
    int starHits = 0;
    int ballHits = 0;
    vec3 ballColor = vec3(0.0);
    for (int sy = 0; sy < 4; ++sy) {
        for (int sx = 0; sx < 4; ++sx) {
            vec2 offset = (vec2(sx, sy) - 1.5) * 0.25 * cellSize / resolution;
            vec4 sample4 = textureLod(sceneTexture, sceneUV + offset, 0.0);
            vec3 s = sample4.rgb;
            if (sample4.a > 0.9) {
                starHits++;
            } else if (sample4.a > 0.4) {
                ballHits++;
                ballColor += s;
            }
            float chroma = max(s.r, max(s.g, s.b)) - min(s.r, min(s.g, s.b));
            if (max(s.r, max(s.g, s.b)) > 0.97 && chroma > bestChroma) {
                bestChroma = chroma;
                bestColor = s;
            }
        }
    }
    if (bestChroma > 0.35)
        color = bestColor / max(bestColor.r, max(bestColor.g, bestColor.b));
    float luminance = dot(color, vec3(0.299, 0.587, 0.114));
    float peak = max(color.r, max(color.g, color.b));
    float brightness = pow(clamp(mix(luminance, peak, 0.5) * 1.3, 0.0, 1.0), 0.75);

    int glyph = int(floor(brightness * (float(RAMP_LENGTH) - 0.001)));
    vec3 tint = peak > 0.001 ? color / peak : vec3(0.0);
    vec3 outColor = tint * (0.35 + 0.65 * brightness);

    if (starHits >= 5) {
        int letter = int(mod(cell.x + cell.y * 3.0 + floor(time * 6.0), 8.0));
        glyph = WORD[letter];
        outColor = vec3(1.0, 0.12, 0.12) * (0.7 + 0.3 * sin(time * 4.0 + cell.y));
    } else if (ballHits >= 6) {
        int index = int(mod(cell.x + floor(time * TICKER_SPEED), float(messageLength)));
        glyph = message[index];
        vec3 avg = ballColor / float(ballHits);
        float avgPeak = max(avg.r, max(avg.g, avg.b));
        vec3 ballTint = avgPeak > 0.001 ? avg / avgPeak : vec3(1.0);
        outColor = mix(ballTint, vec3(1.0), 0.35);
    }

    float progress = clamp(time / LOAD_DURATION, 0.0, 1.0);
    float edge = progress * (cells.y + 6.0) - 3.0 + hash(vec2(cell.x, 7.0)) * 2.0;

    if (cell.y > edge) {
        glyph = 0;
    } else if (cell.y > edge - 1.0 && glyph > 0) {
        glyph = int(hash(cell + floor(time * 20.0)) * 9.99);
    }

    float ink = glyphPixel(glyph, local);
    FragColor = vec4(outColor * ink, 1.0);
}
`;
