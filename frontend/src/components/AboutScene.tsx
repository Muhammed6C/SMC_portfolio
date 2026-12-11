import React, { MutableRefObject, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF, useProgress } from '@react-three/drei';
import {
  Box3,
  BufferGeometry,
  Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Texture,
  Vector3,
} from 'three';
import { INITIAL_CAMERA, CameraState, Theme } from './AboutScene.types';

const STANDARD_TEXTURE_KEYS = [
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'map',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
] as const;

const PHYSICAL_TEXTURE_KEYS = [
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'iridescenceMap',
  'iridescenceThicknessMap',
  'sheenColorMap',
  'sheenRoughnessMap',
  'specularColorMap',
  'specularIntensityMap',
  'thicknessMap',
  'transmissionMap',
] as const;

const Loader: React.FC = () => {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="whitespace-nowrap border border-[#E4E4E7] bg-[#FAFAFA]/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#52525B] backdrop-blur dark:border-[#27272A] dark:bg-[#09090B]/90 dark:text-[#A1A1AA]">
        Chargement de la scène {Math.round(progress)}%
      </div>
    </Html>
  );
};

const CameraRig: React.FC<{ state: MutableRefObject<CameraState>; active: boolean }> = ({
  state,
  active,
}) => {
  const { camera, invalidate } = useThree();
  const lookTarget = useMemo(() => new Vector3(), []);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useFrame(() => {
    const next = state.current;
    camera.position.set(next.x, next.y, next.z);
    lookTarget.set(next.lookX, next.lookY, next.lookZ);
    camera.lookAt(lookTarget);
  });
  return null;
};

const DESK_POSITION: [number, number, number] = [2.4, 0, 0];
const DESK_SCALE = 1;
const RACK_POSITION: [number, number, number] = [4.35, 0, 0.18];
const RACK_SCALE = 0.82;

const cloneMaterial = (material: Material): Material => {
  if (!(material instanceof MeshStandardMaterial)) return material.clone();

  const clone = material.clone();
  for (const key of STANDARD_TEXTURE_KEYS) {
    const texture = material[key];
    if (texture) clone[key] = texture.clone();
  }

  if (material instanceof MeshPhysicalMaterial && clone instanceof MeshPhysicalMaterial) {
    for (const key of PHYSICAL_TEXTURE_KEYS) {
      const texture = material[key];
      if (texture) clone[key] = texture.clone();
    }
  }

  return clone;
};

const getTextures = (material: Material): Texture[] => {
  if (!(material instanceof MeshStandardMaterial)) return [];

  const textures = STANDARD_TEXTURE_KEYS
    .map((key) => material[key])
    .filter((texture): texture is Texture => texture !== null);

  if (material instanceof MeshPhysicalMaterial) {
    textures.push(
      ...PHYSICAL_TEXTURE_KEYS
        .map((key) => material[key])
        .filter((texture): texture is Texture => texture !== null),
    );
  }

  return textures;
};

const disposeScene = (scene: Object3D): void => {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();

  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    geometries.add(object.geometry);
    const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
    meshMaterials.forEach((material) => {
      materials.add(material);
      getTextures(material).forEach((texture) => textures.add(texture));
    });
  });

  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
};

const SceneModel: React.FC<{ url: string; position: [number, number, number]; scale: number }> = ({
  url,
  position,
  scale,
}) => {
  const { scene } = useGLTF(url, false, true);
  const cleanupTimer = useRef<number | null>(null);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const geometries = new Map<BufferGeometry, BufferGeometry>();
    const materials = new Map<Material, Material>();

    clone.traverse((object) => {
      if (!(object instanceof Mesh)) return;

      const geometry = geometries.get(object.geometry) ?? object.geometry.clone();
      geometries.set(object.geometry, geometry);
      object.geometry = geometry;

      const cloneMeshMaterial = (material: Material): Material => {
        const cloned = materials.get(material) ?? cloneMaterial(material);
        materials.set(material, cloned);
        return cloned;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(cloneMeshMaterial)
        : cloneMeshMaterial(object.material);
    });

    clone.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(clone);
    const center = bounds.getCenter(new Vector3());
    clone.position.x -= center.x;
    clone.position.y -= bounds.min.y;
    clone.position.z -= center.z;
    return clone;
  }, [scene]);

  useEffect(() => {
    if (cleanupTimer.current !== null) {
      window.clearTimeout(cleanupTimer.current);
      cleanupTimer.current = null;
    }

    return () => {
      cleanupTimer.current = window.setTimeout(() => {
        disposeScene(model);
        useGLTF.clear(url);
        cleanupTimer.current = null;
      }, 0);
    };
  }, [model, url]);

  return (
    <group position={position} scale={scale}>
      <primitive object={model} dispose={null} />
    </group>
  );
};

const AboutScene: React.FC<{
  cameraState: MutableRefObject<CameraState>;
  theme: Theme;
  active: boolean;
}> = ({ cameraState, theme, active }) => {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.25]}
      shadows="percentage"
      camera={{ position: [INITIAL_CAMERA.x, INITIAL_CAMERA.y, INITIAL_CAMERA.z], fov: 38 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <CameraRig state={cameraState} active={active} />
      <ambientLight intensity={theme === 'dark' ? 0.38 : 0.58} />
      <directionalLight
        castShadow
        position={[4, 6, 5]}
        intensity={theme === 'dark' ? 1.2 : 1.45}
        shadow-mapSize={[512, 512]}
      />
      <pointLight
        position={[0.95, 1.35, 0.3]}
        color="#7DD3FC"
        intensity={theme === 'dark' ? 7 : 4.5}
        distance={4.5}
        decay={2}
      />
      <Suspense fallback={<Loader />}>
        <SceneModel
          url="/models/workspace-desk-optimized.glb"
          position={DESK_POSITION}
          scale={DESK_SCALE}
        />
        <SceneModel
          url="/models/dumbbell-rack-optimized.glb"
          position={RACK_POSITION}
          scale={RACK_SCALE}
        />
      </Suspense>
    </Canvas>
  );
};

export default AboutScene;
