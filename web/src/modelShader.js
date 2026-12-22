// Port of shaders/model.vert + shaders/model.frag.
// three.js supplies modelMatrix, viewMatrix, projectionMatrix, cameraPosition,
// and the attributes position / normal / uv.

export const modelVert = /* glsl */ `
out vec3 WorldPos;
out vec3 LocalPos;
out vec3 vNormal;
out vec2 TexCoord;

void main()
{
    vec4 world = modelMatrix * vec4(position, 1.0);
    WorldPos = world.xyz;
    LocalPos = position;
    vNormal = mat3(modelMatrix) * normal;   // model is a pure rotation
    TexCoord = uv;
    gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const modelFrag = /* glsl */ `
out vec4 FragColor;

in vec3 WorldPos;
in vec3 LocalPos;
in vec3 vNormal;
in vec2 TexCoord;

uniform sampler2D diffuseMap;
uniform sampler2D emissiveMap;
uniform sampler2D roughnessMap;
uniform bool hasDiffuseMap;
uniform bool hasEmissiveMap;
uniform bool hasRoughnessMap;
uniform bool isStar;
uniform bool isFairyLights;
uniform bool isDecoration;
uniform vec3 baseColor;
uniform float specularStrength;

uniform vec3 spotPos;
uniform vec3 spotDir;
uniform float spotInner;
uniform float spotOuter;
uniform vec3 spotColor;
uniform float ambient;
uniform float time;

const vec3 BULB_COLORS[3] = vec3[3](
    vec3(1.0, 0.85, 0.6),
    vec3(1.0, 0.68, 0.25),
    vec3(1.0, 0.5, 0.12)
);

float hash(vec3 p)
{
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}

float smoothNoise(float seed, float t)
{
    float i = floor(t);
    float f = fract(t);
    float a = fract(sin(seed * 91.3 + i * 12.9898) * 43758.5453);
    float b = fract(sin(seed * 91.3 + (i + 1.0) * 12.9898) * 43758.5453);
    return mix(a, b, f * f * (3.0 - 2.0 * f));
}

float flicker(float seed)
{
    float slow = smoothNoise(seed, time * (1.5 + seed * 2.0));
    float fast = smoothNoise(seed + 7.0, time * 14.0);
    float on = smoothstep(0.25, 0.55, slow);
    return on * (0.75 + 0.25 * fast);
}

vec3 bulbColor(float seed)
{
    return BULB_COLORS[int(floor(seed * 2.999))];
}

void main()
{
    vec4 albedo = hasDiffuseMap ? texture(diffuseMap, TexCoord) : vec4(baseColor, 1.0);
    if (albedo.a < 0.5)
        discard;
    if (isStar)
        albedo.rgb = vec3(0.95, 0.05, 0.05);

    vec3 v = normalize(cameraPosition - WorldPos);
    vec3 n = normalize(vNormal);
    if (dot(n, v) < 0.0)
        n = -n;

    vec3 toLight = spotPos - WorldPos;
    float dist = length(toLight);
    vec3 l = toLight / dist;
    float theta = dot(-l, normalize(spotDir));
    float cone = smoothstep(spotOuter, spotInner, theta);
    float attenuation = 1.0 / (1.0 + 0.04 * dist * dist);
    float diffuse = max(dot(n, l), 0.0);

    float roughness = hasRoughnessMap ? texture(roughnessMap, TexCoord).r : 0.8;
    float shininess = mix(256.0, 8.0, roughness);
    vec3 h = normalize(l + v);
    float specular = diffuse > 0.0 ? pow(max(dot(n, h), 0.0), shininess) * specularStrength * (1.0 - 0.7 * roughness) : 0.0;

    vec3 light = spotColor * cone * attenuation;
    vec3 color = albedo.rgb * ambient + (albedo.rgb * diffuse + vec3(specular)) * light;

    float glowMask = 0.0;

    if (isDecoration) {
        float sweepY = mod(time * 0.5, 3.0) - 1.2;
        float sweep = exp(-pow((LocalPos.y - sweepY) * 9.0, 2.0));
        float shine = 1.0 - 0.7 * roughness;
        color += (albedo.rgb * 1.2 + vec3(0.6 * shine)) * sweep;

        float ballSeed = hash(floor(LocalPos * 12.0));
        float sparkleTime = time * 1.3 + ballSeed * 17.0;
        float sparkle = step(0.9, hash(vec3(ballSeed, floor(sparkleTime), 3.0)));
        sparkle *= pow(1.0 - fract(sparkleTime), 6.0);
        color += vec3(1.0) * sparkle * pow(max(dot(n, h), 0.0), 16.0) * 4.0 * shine;
    }

    if (hasEmissiveMap) {
        vec3 glow = texture(emissiveMap, TexCoord).rgb;
        float glowAmount = max(glow.r, max(glow.g, glow.b));
        glowMask = glowAmount;
        float seed = hash(floor(LocalPos * 30.0));
        color = mix(color, bulbColor(seed) * 4.0 * flicker(seed), clamp(glowAmount * 2.0, 0.0, 1.0));
    }

    if (isFairyLights) {
        float seed = hash(floor(LocalPos * 40.0));
        color = bulbColor(seed) * (0.15 + 3.5 * flicker(seed));
    }

    if (isStar)
        color += albedo.rgb * 0.35;

    // alpha is not transparency: it tags pixels for the ASCII pass
    // 1.0 = star, 0.5 = decoration (gets the scrolling message)
    float mask = 0.0;
    if (isStar)
        mask = 1.0;
    else if (isDecoration && glowMask < 0.1)
        mask = 0.5;
    FragColor = vec4(color, mask);
}
`;
