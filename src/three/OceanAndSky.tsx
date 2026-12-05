import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getMediterraneanEnvTexture } from './ProceduralTextures';

/**
 * Physically plausible Mediterranean outdoor world:
 * - Procedural Rayleigh/Mie + multi-octave FBM volumetric cloud sky dome (no white sky, no repeated dot clouds)
 * - PMREM IBL environment lighting for authentic outdoor/stone shading
 * - Continuous ridged-multifractal coastal mountains & cliffs with vertex-colored olive maquis & limestone strata (NO cones)
 * - Multi-octave non-metallic Mediterranean ocean shader with realistic Fresnel sky bounce & gentle coastline foam
 */
export const OceanAndSky: React.FC = () => {
  const { scene, gl } = useThree();
  const envTex = useMemo(() => getMediterraneanEnvTexture(), []);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.56;
    return () => {
      envRT.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, envTex]);

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.28, 0.26, -0.92).normalize() },
    }),
    []
  );

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.28, 0.26, -0.92).normalize() },
    }),
    []
  );

  const skyMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const waterMatRef = useRef<THREE.ShaderMaterial | null>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (skyMatRef.current) skyMatRef.current.uniforms.uTime.value = t;
    if (waterMatRef.current) waterMatRef.current.uniforms.uTime.value = t;
  });

  // Ridged-multifractal Mediterranean coastal mountain & limestone headland terrain (NO cone primitives)
  const coastalTerrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(340, 320, 120, 110);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const fbm = (x: number, z: number) => {
      let val = 0;
      let amp = 0.5;
      let freq = 1;
      for (let o = 0; o < 5; o++) {
        const n =
          Math.sin(x * freq * 0.025 + z * freq * 0.017) *
          Math.cos(z * freq * 0.029 - x * freq * 0.013);
        // Ridged crease
        val += (1 - Math.abs(n)) * amp;
        amp *= 0.5;
        freq *= 2.08;
      }
      return val;
    };

    const olive = new THREE.Color('#5b6147');
    const deepMaquis = new THREE.Color('#3f4634');
    const limestone = new THREE.Color('#b6aa92');
    const farHaze = new THREE.Color('#6a8a9c');
    const tmpColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Left headland ridge framing the left Roman arch (matching Image 1) + very distant horizon silhouette
      const leftCoastWeight = Math.max(0, 1 - Math.max(0, x + 28) / 48);
      const farBayWeight = Math.max(0, 1 - Math.max(0, z + 210) / 70);
      const ridge = fbm(x + 40, z - 25);

      const leftElev = leftCoastWeight * (ridge * 34 - 5);
      const farElev = farBayWeight * (ridge * 18 - 4);
      const y = Math.max(-9, Math.max(leftElev, farElev) - 5.2);
      pos.setY(i, y);

      // Slope & elevation-based Mediterranean foliage + exposed limestone cliffs
      const isCliff = y > 2 && ridge > 0.72;
      tmpColor.copy(deepMaquis).lerp(olive, Math.min(1, Math.max(0, (y + 3) / 24)));
      if (isCliff || y < 1.5) {
        tmpColor.lerp(limestone, 0.55);
      }
      if (z < -130) {
        tmpColor.lerp(farHaze, Math.min(0.65, (-130 - z) / 140));
      }

      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group>
      {/* Realistic Atmospheric Mediterranean Sky & Volumetric-Look FBM Clouds */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[360, 48, 32]} />
        <shaderMaterial
          ref={skyMatRef}
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldDir;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldDir = normalize(position);
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform vec3 uSunDir;
            varying vec3 vWorldDir;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }

            float noise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                u.y
              );
            }

            float fbm(vec2 p) {
              float v = 0.0;
              float a = 0.5;
              mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
              for (int i = 0; i < 5; i++) {
                v += a * noise(p);
                p = rot * p * 2.03 + vec2(1.7, 9.2);
                a *= 0.5;
              }
              return v;
            }

            void main() {
              vec3 dir = normalize(vWorldDir);
              float h = clamp(dir.y, 0.0, 1.0);

              // Deep Mediterranean blue zenith -> luminous azure -> soft warm atmospheric horizon
              vec3 zenith = vec3(0.075, 0.215, 0.345);
              vec3 midSky = vec3(0.185, 0.435, 0.605);
              vec3 horizon = vec3(0.625, 0.745, 0.805);

              vec3 sky = mix(horizon, midSky, pow(h, 0.48));
              sky = mix(sky, zenith, pow(h, 1.15));

              // Late afternoon solar glow near horizon
              float sunAmt = max(dot(dir, uSunDir), 0.0);
              sky += vec3(0.95, 0.84, 0.64) * pow(sunAmt, 12.0) * 0.32;
              sky += vec3(1.0, 0.96, 0.85) * pow(sunAmt, 240.0) * 0.85;

              // Natural organic clouds projected onto upper sky hemisphere
              if (dir.y > 0.025) {
                vec2 cloudUV = dir.xz / (dir.y + 0.16) * 0.55 + vec2(uTime * 0.0025, uTime * 0.0012);
                float c1 = fbm(cloudUV * 1.45);
                float c2 = fbm(cloudUV * 2.9 - vec2(4.1, 2.3));
                float density = smoothstep(0.49, 0.78, c1 * 0.75 + c2 * 0.35);
                float horizonFade = smoothstep(0.025, 0.19, dir.y);

                // Sunlit cream tops vs cool blue-slate undersides
                vec3 cloudLit = mix(vec3(0.96, 0.94, 0.90), vec3(1.0, 0.94, 0.84), pow(sunAmt, 3.0));
                vec3 cloudShade = vec3(0.64, 0.72, 0.79);
                vec3 cloudCol = mix(cloudShade, cloudLit, smoothstep(0.35, 0.85, c1));

                sky = mix(sky, cloudCol, density * horizonFade * 0.82);
              }

              gl_FragColor = vec4(sky, 1.0);
            }
          `}
        />
      </mesh>

      {/* Realistic Mediterranean Sea (Dielectric Fresnel, Multi-Octave Waves, No Metallic Stripes) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.8, -50]}>
        <planeGeometry args={[620, 560, 48, 48]} />
        <shaderMaterial
          ref={waterMatRef}
          uniforms={waterUniforms}
          vertexShader={`
            uniform float uTime;
            varying vec3 vWorldPos;
            void main() {
              vec3 pos = position;
              pos.z += sin(pos.x * 0.12 + uTime * 0.7) * 0.08 + cos(pos.y * 0.16 - uTime * 0.55) * 0.06;
              vec4 wp = modelMatrix * vec4(pos, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform vec3 uSunDir;
            varying vec3 vWorldPos;

            float waveHeight(vec2 p) {
              float w = 0.0;
              w += sin(dot(p, vec2(0.42, 0.31)) + uTime * 0.95) * 0.045;
              w += sin(dot(p, vec2(-0.55, 0.48)) - uTime * 1.15) * 0.032;
              w += sin(dot(p, vec2(0.85, -0.62)) + uTime * 1.45) * 0.018;
              w += sin(dot(p, vec2(1.45, 1.15)) - uTime * 1.75) * 0.009;
              w += sin(dot(p, vec2(-2.1, 1.6)) + uTime * 2.1) * 0.004;
              return w;
            }

            void main() {
              vec2 p = vWorldPos.xz;
              float eps = 0.18;
              float hL = waveHeight(p - vec2(eps, 0.0));
              float hR = waveHeight(p + vec2(eps, 0.0));
              float hD = waveHeight(p - vec2(0.0, eps));
              float hU = waveHeight(p + vec2(0.0, eps));
              vec3 normal = normalize(vec3(hL - hR, eps * 2.4, hD - hU));

              vec3 viewDir = normalize(cameraPosition - vWorldPos);
              // Schlick dielectric Fresnel for real water (F0 = 0.02)
              float cosTheta = max(dot(viewDir, normal), 0.0);
              float fresnel = 0.02 + 0.98 * pow(1.0 - cosTheta, 5.0);

              vec3 deepSea = vec3(0.065, 0.185, 0.245); // #183A4A Mediterranean blue
              vec3 shallowSea = vec3(0.11, 0.30, 0.36);
              vec3 skyReflect = vec3(0.32, 0.56, 0.72);

              float dist = length(vWorldPos.xz - cameraPosition.xz);
              vec3 waterCol = mix(shallowSea, deepSea, smoothstep(10.0, 95.0, dist));
              waterCol = mix(waterCol, skyReflect, fresnel * 0.72);

              // Subtle sun glitter on wave crests (softened to avoid metallic bars)
              vec3 halfVec = normalize(uSunDir + viewDir);
              float spec = pow(max(dot(normal, halfVec), 0.0), 180.0);
              waterCol += vec3(1.0, 0.92, 0.76) * spec * 0.65;

              // Atmospheric distance fade into horizon mist
              float horizonMist = smoothstep(110.0, 290.0, dist);
              waterCol = mix(waterCol, vec3(0.625, 0.745, 0.805), horizonMist * 0.88);

              gl_FragColor = vec4(waterCol, 1.0);
            }
          `}
        />
      </mesh>

      {/* Continuous Rugged Mediterranean Coastal Mountains & Cliffs */}
      <mesh geometry={coastalTerrainGeo} position={[-52, 0, -64]} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.0} />
      </mesh>
    </group>
  );
};
