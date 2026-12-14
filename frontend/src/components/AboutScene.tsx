import React, { MutableRefObject, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, useGLTF, useProgress } from '@react-three/drei';
import {
  Box3,
  BufferGeometry,
  Color,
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

const CameraRig: React.FC<{
  state: MutableRefObject<CameraState>;
  active: boolean;
  theme: Theme;
}> = ({ state, active, theme }) => {
  const { camera, invalidate } = useThree();
  const lookTarget = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const next = state.current;
    camera.position.set(next.x, next.y, next.z);
    lookTarget.set(next.lookX, next.lookY, next.lookZ);
    camera.lookAt(lookTarget);
    invalidate();
  }, [active, camera, invalidate, lookTarget, state, theme]);

  useFrame(() => {
    const next = state.current;
    camera.position.set(next.x, next.y, next.z);
    lookTarget.set(next.lookX, next.lookY, next.lookZ);
    camera.lookAt(lookTarget);
  });
  return null;
};

const WebGLContextMonitor: React.FC<{ onWebGLFailure?: () => void }> = ({ onWebGLFailure }) => {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onWebGLFailure?.();
    };
    const handleContextRestored = () => invalidate();

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [gl, invalidate, onWebGLFailure]);

  return null;
};

const DESK_POSITION: [number, number, number] = [2.4, 0, 0];
const DESK_SCALE = 1;
const RACK_POSITION: [number, number, number] = [4.35, 0, 0.18];
const RACK_SCALE = 0.82;
const DARK_RACK_PLASTIC = new Color('#555A62');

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

const SceneModel: React.FC<{
  url: string;
  position: [number, number, number];
  scale: number;
  theme: Theme;
  improveDarkContrast?: boolean;
}> = ({ url, position, scale, theme, improveDarkContrast = false }) => {
  const { scene } = useGLTF(url, false, true);
  const { invalidate } = useThree();
  const cleanupTimer = useRef<number | null>(null);
  const originalColors = useRef(new WeakMap<MeshStandardMaterial, Color>());
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const geometries = new Map<BufferGeometry, BufferGeometry>();
    const materials = new Map<Material, Material>();

    clone.traverse((object) => {
      if (!(object instanceof Mesh)) return;

      object.castShadow = true;
      object.receiveShadow = true;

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
    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
      meshMaterials.forEach((material) => {
        if (!(material instanceof MeshStandardMaterial)) return;

        const originalColor = originalColors.current.get(material) ?? material.color.clone();
        originalColors.current.set(material, originalColor);
        if (theme === 'dark' && improveDarkContrast && material.name.toLowerCase() === 'plastic') {
          material.color.copy(DARK_RACK_PLASTIC);
        } else {
          material.color.copy(originalColor);
        }
      });
    });
    invalidate();
  }, [improveDarkContrast, invalidate, model, theme]);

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
  staticFrame?: boolean;
  initialCamera?: CameraState;
  fieldOfView?: number;
  onWebGLFailure?: () => void;
}> = ({
  cameraState,
  theme,
  active,
  staticFrame = false,
  initialCamera = INITIAL_CAMERA,
  fieldOfView = 38,
  onWebGLFailure,
}) => {
  return (
    <Canvas
      frameloop={staticFrame ? 'demand' : active ? 'always' : 'never'}
      dpr={[1, 1.25]}
      shadows="percentage"
      camera={{ position: [initialCamera.x, initialCamera.y, initialCamera.z], fov: fieldOfView }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <CameraRig state={cameraState} active={active} theme={theme} />
      <WebGLContextMonitor onWebGLFailure={onWebGLFailure} />
      <ambientLight intensity={theme === 'dark' ? 0.45 : 0.72} />
      <hemisphereLight
        args={['#E6EEFF', '#13161C', theme === 'dark' ? 0.55 : 0.25]}
      />
      <Environment
        background={false}
        resolution={128}
        frames={1}
        environmentIntensity={theme === 'dark' ? 0.9 : 0.45}
      >
        <Lightformer
          form="rect"
          position={[0, 5, -4]}
          scale={[9, 5, 1]}
          color="#E5EDF9"
          intensity={theme === 'dark' ? 3 : 1.5}
        />
        <Lightformer
          form="rect"
          position={[-5, 1, 1]}
          rotation-y={Math.PI / 2}
          scale={[4, 5, 1]}
          color="#CBD8EB"
          intensity={theme === 'dark' ? 2 : 0.8}
        />
        <Lightformer
          form="rect"
          position={[5, 2, 3]}
          rotation-y={-Math.PI / 3}
          scale={[3, 4, 1]}
          color="#F1F5F9"
          intensity={theme === 'dark' ? 1.5 : 0.7}
        />
      </Environment>
      <directionalLight
        castShadow
        position={[4.5, 6.5, 5.5]}
        color="#FAFAFA"
        intensity={theme === 'dark' ? 1.35 : 1.55}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-4, 3.5, -3]}
        color="#D9E5F5"
        intensity={theme === 'dark' ? 0.8 : 0.2}
      />
      <directionalLight
        position={[-4, 3, 2]}
        color="#E4E4E7"
        intensity={theme === 'dark' ? 0.35 : 0.45}
      />
      <pointLight
        position={[3.6, 2.4, -1.8]}
        color="#F4F4F5"
        intensity={theme === 'dark' ? 2.2 : 1.4}
        distance={8}
        decay={2}
      />
      <Suspense fallback={<Loader />}>
        <SceneModel
          url="/models/workspace-desk-optimized.glb"
          position={DESK_POSITION}
          scale={DESK_SCALE}
          theme={theme}
        />
        <SceneModel
          url="/models/dumbbell-rack-optimized.glb"
          position={RACK_POSITION}
          scale={RACK_SCALE}
          theme={theme}
          improveDarkContrast
        />
      </Suspense>
    </Canvas>
  );
};

export default AboutScene;
