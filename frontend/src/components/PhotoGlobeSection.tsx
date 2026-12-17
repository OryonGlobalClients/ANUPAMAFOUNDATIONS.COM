import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { X } from "lucide-react";

export interface GlobePhotoItem {
  id: string;
  title: string;
  category?: string;
  url: string;
}

const DEFAULT_GLOBE_IMAGES: GlobePhotoItem[] = [
  { id: "g1", title: "Digital Literacy Workshop", category: "Education", url: "/images/journey/solo-01.jpg" },
  { id: "g2", title: "Rural Health Check-up Camp", category: "Healthcare", url: "/images/journey/solo-02.jpg" },
  { id: "g3", title: "Women Empowerment Session", category: "Women Empowerment", url: "/images/journey/c15-1.jpg" },
  { id: "g4", title: "Tailoring & Skill Hub", category: "Women Empowerment", url: "/images/journey/c15-2.jpg" },
  { id: "g5", title: "Tree Plantation Drive", category: "Environment", url: "/images/journey/c13-1.jpg" },
  { id: "g6", title: "Village Doctor Consultation", category: "Healthcare", url: "/images/journey/c17-1.jpg" },
  { id: "g7", title: "Mobile Repair Training", category: "Skill Development", url: "/images/journey/solo-05.jpg" },
  { id: "g8", title: "Greener Tomorrow Drive", category: "Environment", url: "/images/journey/solo-08.jpg" },
  { id: "g9", title: "Women Self-Help Group", category: "Women Empowerment", url: "/images/journey/c15-3.jpg" },
  { id: "g10", title: "Community Health Camp", category: "Healthcare", url: "/images/journey/c17-2.jpg" },
  { id: "g11", title: "Smart Classroom Learning", category: "Education", url: "/images/journey/solo-10.jpg" },
  { id: "g12", title: "Clean Drinking Water", category: "Community", url: "/images/journey/solo-11.jpg" },
  { id: "g13", title: "Clean Village Initiative", category: "Environment", url: "/images/journey/c13-2.jpg" },
  { id: "g14", title: "Diagnostic Screening", category: "Healthcare", url: "/images/journey/c17-3.jpg" },
  { id: "g15", title: "Entrepreneurship Support", category: "Women Empowerment", url: "/images/journey/c15-4.jpg" },
  { id: "g16", title: "School Water Station", category: "Community", url: "/images/journey/solo-14.jpg" },
  { id: "g17", title: "Health Awareness Session", category: "Healthcare", url: "/images/journey/c17-4.jpg" },
  { id: "g18", title: "Field Volunteer Outreach", category: "Healthcare", url: "/images/journey/c12-2.jpg" },
  { id: "g19", title: "Women Tailoring Batch", category: "Women Empowerment", url: "/images/journey/solo-16.jpg" },
  { id: "g20", title: "Environmental Awareness", category: "Environment", url: "/images/journey/c13-3.jpg" },
  { id: "g21", title: "Senior Care & Medicines", category: "Healthcare", url: "/images/journey/c17-5.jpg" },
  { id: "g22", title: "Youth Technical Skills", category: "Skill Development", url: "/images/journey/solo-19.jpg" },
  { id: "g23", title: "Rural Digital Classroom", category: "Education", url: "/images/hero-classroom.jpg" },
  { id: "g24", title: "Community Fellowship", category: "Community", url: "/images/hero-community.jpg" },
  { id: "g25", title: "Skill Workshop Cuttack", category: "Women Empowerment", url: "/images/event-skill-workshop.jpg" },
  { id: "g26", title: "Mobile Medical Van", category: "Healthcare", url: "/images/event-health-camp.jpg" },
  { id: "g27", title: "Winter Relief Drive", category: "Relief Drives", url: "/images/event-blanket-drive.jpg" },
  { id: "g28", title: "Interactive STEM Hub", category: "Education", url: "/images/blog-digital-classroom.jpg" },
  { id: "g29", title: "Volunteer Field Team", category: "Community", url: "/images/volunteer-group.jpg" },
  { id: "g30", title: "Changemaker Circle", category: "Community", url: "/images/hero-membership.jpg" },
];

const TILE_COUNT = 40;
const SPHERE_RADIUS = 1.36;
const TILE_RADIUS = 1.39;

function createCurvedTileGeometry(
  width: number,
  height: number,
  radius: number
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 12, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const d = Math.sqrt(x * x + y * y);
    if (d > 0.0001) {
      const angle = d / radius;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      pos.setXYZ(
        i,
        (x / d) * radius * sinA,
        (y / d) * radius * sinA,
        radius * cosA - radius
      );
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function computeFibonacciTiles(count: number, radius: number) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const dummy = new THREE.Object3D();
  const tiles: Array<{
    index: number;
    position: [number, number, number];
    quaternion: [number, number, number, number];
    normal: THREE.Vector3;
  }> = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * rAtY;
    const z = Math.sin(theta) * rAtY;
    const normal = new THREE.Vector3(x, y, z).normalize();

    dummy.position.copy(normal).multiplyScalar(radius);
    dummy.up.set(0, 1, 0);
    if (Math.abs(normal.y) > 0.99) {
      dummy.up.set(0, 0, 1);
    }
    dummy.lookAt(normal.clone().multiplyScalar(radius * 2));

    tiles.push({
      index: i,
      position: [dummy.position.x, dummy.position.y, dummy.position.z],
      quaternion: [
        dummy.quaternion.x,
        dummy.quaternion.y,
        dummy.quaternion.z,
        dummy.quaternion.w,
      ],
      normal,
    });
  }

  return tiles;
}

interface CurvedPhotoTileProps {
  geometry: THREE.PlaneGeometry;
  photo: GlobePhotoItem;
  position: [number, number, number];
  quaternion: [number, number, number, number];
  onSelect: (worldDir: THREE.Vector3, photo: GlobePhotoItem) => void;
  onHoverChange: (hovered: boolean) => void;
}

function CurvedPhotoTile({
  geometry,
  photo,
  position,
  quaternion,
  onSelect,
  onHoverChange,
}: CurvedPhotoTileProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      photo.url,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        setTexture((prev) => {
          prev?.dispose();
          return tex;
        });
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
    };
  }, [photo.url]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = hovered ? 1.07 : 1;
    meshRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      Math.min(1, delta * 10)
    );
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={position}
      quaternion={quaternion}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverChange(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!meshRef.current) return;
        const worldPos = new THREE.Vector3();
        meshRef.current.getWorldPosition(worldPos);
        onSelect(worldPos.normalize(), photo);
      }}
    >
      <meshStandardMaterial
        key={texture ? "textured" : "loading"}
        map={texture}
        color={texture ? (hovered ? "#ffffff" : "#f7f7f7") : "#F3D6D6"}
        roughness={0.45}
        metalness={0.05}
        side={THREE.DoubleSide}
        needsUpdate
      />
    </mesh>
  );
}

interface GlobeSceneProps {
  photos: GlobePhotoItem[];
  paused: boolean;
  focusDir: THREE.Vector3 | null;
  onFocusComplete: () => void;
  onSelectTile: (worldDir: THREE.Vector3, photo: GlobePhotoItem) => void;
  onHoverChange: (hovered: boolean) => void;
  onDragChange: (dragging: boolean) => void;
}

function GlobeScene({
  photos,
  paused,
  focusDir,
  onFocusComplete,
  onSelectTile,
  onHoverChange,
  onDragChange,
}: GlobeSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const tileGeometry = useMemo(
    () => createCurvedTileGeometry(0.46, 0.32, TILE_RADIUS),
    []
  );
  const tileTransforms = useMemo(
    () => computeFibonacciTiles(TILE_COUNT, TILE_RADIUS),
    []
  );

  useEffect(() => {
    return () => {
      tileGeometry.dispose();
    };
  }, [tileGeometry]);

  useFrame((_, delta) => {
    if (groupRef.current && !paused && !focusDir) {
      groupRef.current.rotation.y += delta * 0.16;
    }

    if (focusDir) {
      const targetCamPos = focusDir.clone().multiplyScalar(3.4);
      camera.position.lerp(targetCamPos, Math.min(1, delta * 6));
      controlsRef.current?.update();
      if (camera.position.distanceTo(targetCamPos) < 0.08) {
        onFocusComplete();
      }
    }
  });

  return (
    <>
      <ambientLight intensity={1.05} />
      <directionalLight position={[6, 8, 6]} intensity={0.95} color="#ffffff" />
      <directionalLight position={[-6, -5, -4]} intensity={0.4} color="#FCE4E4" />

      <group ref={groupRef}>
        {/* Transparent Inner Sphere */}
        <mesh>
          <sphereGeometry args={[SPHERE_RADIUS, 64, 64]} />
          <meshStandardMaterial
            color="#650F13"
            transparent
            opacity={0.08}
            depthWrite={false}
            roughness={0.4}
            metalness={0.1}
          />
        </mesh>

        {/* 40 Curved Fibonacci Photo Tiles */}
        {tileTransforms.map((t) => {
          const photo = photos[t.index % photos.length];
          return (
            <CurvedPhotoTile
              key={`${t.index}-${photo.url}`}
              geometry={tileGeometry}
              photo={photo}
              position={t.position}
              quaternion={t.quaternion}
              onSelect={onSelectTile}
              onHoverChange={onHoverChange}
            />
          );
        })}
      </group>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={2.4}
        maxDistance={6.5}
        onStart={() => onDragChange(true)}
        onEnd={() => onDragChange(false)}
      />
    </>
  );
}

export function PhotoGlobeSection({
  existingPhotos = [],
}: {
  existingPhotos?: GlobePhotoItem[];
}) {
  const activePhotos = useMemo(() => {
    const merged = [...existingPhotos, ...DEFAULT_GLOBE_IMAGES];
    const seen = new Set<string>();
    const unique: GlobePhotoItem[] = [];
    for (const item of merged) {
      if (!seen.has(item.url)) {
        seen.add(item.url);
        unique.push(item);
      }
    }
    return unique.length > 0 ? unique : DEFAULT_GLOBE_IMAGES;
  }, [existingPhotos]);

  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [focusDir, setFocusDir] = useState<THREE.Vector3 | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<GlobePhotoItem | null>(null);

  const paused = hovered || dragging || Boolean(lightboxPhoto);

  return (
    <section data-no-float="true" className="w-full bg-transparent">
      <div
        className="relative w-full h-[300px] sm:h-[340px]"
        onPointerLeave={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <Canvas
          camera={{ position: [0, 0.15, 4.4], fov: 44 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <GlobeScene
            photos={activePhotos}
            paused={paused}
            focusDir={focusDir}
            onFocusComplete={() => setFocusDir(null)}
            onSelectTile={(worldDir, photo) => {
              setFocusDir(worldDir);
              setLightboxPhoto(photo);
            }}
            onHoverChange={setHovered}
            onDragChange={setDragging}
          />
        </Canvas>
      </div>

      {/* Lightbox Modal for Clicked Tile */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E5E5E5] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl text-[#171717]"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E5E5]">
              <div>
                <h3 className="font-bold text-sm sm:text-base">{lightboxPhoto.title}</h3>
                {lightboxPhoto.category && (
                  <p className="text-xs text-[#B52C2C] font-semibold">
                    {lightboxPhoto.category}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo preview"
                className="p-1.5 rounded-lg hover:bg-[#F7F6F5] text-[#666666] hover:text-[#171717] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center">
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
