'use client';

import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
    Float,
    Environment,
    MeshDistortMaterial,
    Sparkles,
    Trail,
    OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';

// ─── Constants ─────────────────────────────────────────────────────────────────

const GOLD = new THREE.Color('#C9A84C');
const GOLD2 = new THREE.Color('#E8C97A');
const WHITE = new THREE.Color('#F0EAE0');
const PURPLE = new THREE.Color('#2D0A3F');

// ─── Floating Gold Orb ─────────────────────────────────────────────────────────

function GoldOrb({
    position,
    scale = 1,
    speed = 1,
    distort = 0.4,
}: {
    position: [number, number, number];
    scale?: number;
    speed?: number;
    distort?: number;
}) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame(({ clock }) => {
        if (!meshRef.current) return;
        const t = clock.elapsedTime;
        meshRef.current.rotation.x = t * 0.15 * speed;
        meshRef.current.rotation.y = t * 0.22 * speed;
    });

    return (
        <Float speed={speed} rotationIntensity={0.4} floatIntensity={1.8}>
            <mesh ref={meshRef} position={position} scale={scale}>
                <sphereGeometry args={[1, 64, 64]} />
                <MeshDistortMaterial
                    color={GOLD}
                    distort={distort}
                    speed={2}
                    roughness={0.05}
                    metalness={0.95}
                    envMapIntensity={2}
                />
            </mesh>
        </Float>
    );
}

// ─── Spinning Torus Ring ───────────────────────────────────────────────────────

function GoldRing({
    radius,
    tube,
    rotationOffset = 0,
    speed = 0.12,
}: {
    radius: number;
    tube: number;
    rotationOffset?: number;
    speed?: number;
}) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame(({ clock }) => {
        if (!meshRef.current) return;
        const t = clock.elapsedTime;
        meshRef.current.rotation.x = t * speed + rotationOffset;
        meshRef.current.rotation.y = t * speed * 0.7 + rotationOffset;
        meshRef.current.rotation.z = t * speed * 0.4;
    });

    return (
        <mesh ref={meshRef}>
            <torusGeometry args={[radius, tube, 24, 120]} />
            <meshStandardMaterial
                color={GOLD}
                metalness={1}
                roughness={0.08}
                envMapIntensity={3}
            />
        </mesh>
    );
}

// ─── Mannequin Silhouette (custom geometry) ────────────────────────────────────

function MannequinSilhouette({
    position,
    scale = 1,
    opacity = 0.15,
    speed = 0.5,
}: {
    position: [number, number, number];
    scale?: number;
    opacity?: number;
    speed?: number;
}) {
    const groupRef = useRef<THREE.Group>(null);

    useFrame(({ clock }) => {
        if (!groupRef.current) return;
        const t = clock.elapsedTime;
        // Gentle sway
        groupRef.current.rotation.y = Math.sin(t * speed * 0.3) * 0.06;
        groupRef.current.position.y =
            position[1] + Math.sin(t * speed * 0.5) * 0.08;
    });

    const mat = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: GOLD,
                metalness: 0.6,
                roughness: 0.3,
                transparent: true,
                opacity,
                wireframe: false,
            }),
        [opacity]
    );

    const wireMat = useMemo(
        () =>
            new THREE.MeshBasicMaterial({
                color: GOLD2,
                transparent: true,
                opacity: opacity * 0.6,
                wireframe: true,
            }),
        [opacity]
    );

    return (
        <group ref={groupRef} position={position} scale={scale}>
            {/* Head */}
            <mesh position={[0, 2.1, 0]} material={mat}>
                <sphereGeometry args={[0.28, 16, 16]} />
            </mesh>

            {/* Neck */}
            <mesh position={[0, 1.78, 0]} material={mat}>
                <cylinderGeometry args={[0.1, 0.13, 0.28, 12]} />
            </mesh>

            {/* Torso */}
            <mesh position={[0, 0.9, 0]} material={mat}>
                <cylinderGeometry args={[0.28, 0.22, 1.6, 16]} />
            </mesh>
            <mesh position={[0, 0.9, 0]} material={wireMat}>
                <cylinderGeometry args={[0.29, 0.23, 1.6, 16]} />
            </mesh>

            {/* Hips */}
            <mesh position={[0, 0.05, 0]} material={mat}>
                <cylinderGeometry args={[0.28, 0.25, 0.4, 16]} />
            </mesh>

            {/* Left leg */}
            <mesh position={[-0.14, -0.85, 0]} material={mat}>
                <cylinderGeometry args={[0.1, 0.08, 1.6, 12]} />
            </mesh>

            {/* Right leg */}
            <mesh position={[0.14, -0.85, 0]} material={mat}>
                <cylinderGeometry args={[0.1, 0.08, 1.6, 12]} />
            </mesh>

            {/* Left arm */}
            <mesh
                position={[-0.52, 1.1, 0]}
                rotation={[0, 0, Math.PI / 5]}
                material={mat}
            >
                <cylinderGeometry args={[0.07, 0.06, 1.1, 10]} />
            </mesh>

            {/* Right arm */}
            <mesh
                position={[0.52, 1.1, 0]}
                rotation={[0, 0, -Math.PI / 5]}
                material={mat}
            >
                <cylinderGeometry args={[0.07, 0.06, 1.1, 10]} />
            </mesh>
        </group>
    );
}

// ─── Floating Particles Grid ───────────────────────────────────────────────────

function ParticleField() {
    const count = 300;
    const spread = 14;

    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            arr[i * 3] = (Math.random() - 0.5) * spread;
            arr[i * 3 + 1] = (Math.random() - 0.5) * spread;
            arr[i * 3 + 2] = (Math.random() - 0.5) * spread * 0.5;
        }
        return arr;
    }, []);

    const pointsRef = useRef<THREE.Points>(null);

    useFrame(({ clock }) => {
        if (!pointsRef.current) return;
        pointsRef.current.rotation.y = clock.elapsedTime * 0.015;
        pointsRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.008) * 0.1;
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[positions, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                color={GOLD}
                size={0.04}
                transparent
                opacity={0.55}
                sizeAttenuation
                depthWrite={false}
            />
        </points>
    );
}

// ─── Grid Lines (XZ plane) ────────────────────────────────────────────────────

function GridPlane() {
    const linesRef = useRef<THREE.Group>(null);

    useFrame(({ clock }) => {
        if (!linesRef.current) return;
        // Very slow drift
        linesRef.current.position.z =
            ((clock.elapsedTime * 0.3) % 1) - 0.5;
    });

    const gridMat = useMemo(
        () =>
            new THREE.LineBasicMaterial({
                color: GOLD,
                transparent: true,
                opacity: 0.06,
            }),
        []
    );

    const lines = useMemo(() => {
        const group: JSX.Element[] = [];
        const size = 20;
        const step = 1.5;

        for (let x = -size; x <= size; x += step) {
            const geo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(x, -6, -size),
                new THREE.Vector3(x, -6, size),
            ]);
            group.push(<line key={`v${x}`} geometry={geo} material={gridMat} />);
        }
        for (let z = -size; z <= size; z += step) {
            const geo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(-size, -6, z),
                new THREE.Vector3(size, -6, z),
            ]);
            group.push(<line key={`h${z}`} geometry={geo} material={gridMat} />);
        }
        return group;
    }, [gridMat]);

    return <group ref={linesRef}>{lines}</group>;
}

// ─── Mouse-reactive camera drift ──────────────────────────────────────────────

function CameraRig() {
    const { camera, gl } = useThree();
    const mouse = useRef({ x: 0, y: 0 });
    const target = useRef({ x: 0, y: 0 });

    // Listen to mouse move on the canvas element
    useMemo(() => {
        const el = gl.domElement;
        const onMove = (e: MouseEvent) => {
            mouse.current.x = (e.clientX / el.clientWidth - 0.5) * 2;
            mouse.current.y = (e.clientY / el.clientHeight - 0.5) * 2;
        };
        el.addEventListener('mousemove', onMove, { passive: true });
        return () => el.removeEventListener('mousemove', onMove);
    }, [gl]);

    useFrame(() => {
        // Smooth lerp
        target.current.x += (mouse.current.x - target.current.x) * 0.04;
        target.current.y += (mouse.current.y - target.current.y) * 0.04;

        camera.position.x = target.current.x * 0.8;
        camera.position.y = 0.5 - target.current.y * 0.5;
        camera.lookAt(0, 0, 0);
    });

    return null;
}

// ─── Scene Contents ────────────────────────────────────────────────────────────

function SceneContents() {
    return (
        <>
            {/* Lighting */}
            <ambientLight intensity={0.15} />
            <pointLight position={[8, 8, 6]} color={GOLD} intensity={3} distance={25} />
            <pointLight position={[-8, 4, -6]} color={WHITE} intensity={1.2} distance={20} />
            <pointLight position={[0, -6, 4]} color={PURPLE} intensity={0.8} distance={15} />
            <spotLight
                position={[0, 12, 4]}
                angle={0.35}
                penumbra={0.8}
                intensity={2}
                color={GOLD2}
                castShadow={false}
            />

            {/* Environment */}
            <Environment preset="night" />

            {/* Camera rig */}
            <CameraRig />

            {/* Grid */}
            <GridPlane />

            {/* Particle field */}
            <ParticleField />

            {/* Sparkles */}
            <Sparkles
                count={80}
                scale={10}
                size={1.2}
                speed={0.4}
                color={GOLD}
                opacity={0.6}
            />

            {/* Gold rings */}
            <GoldRing radius={3.5} tube={0.025} rotationOffset={0} speed={0.10} />
            <GoldRing radius={2.8} tube={0.018} rotationOffset={Math.PI / 3} speed={0.14} />
            <GoldRing radius={4.2} tube={0.015} rotationOffset={Math.PI / 1.5} speed={0.08} />

            {/* Gold orbs */}
            <GoldOrb position={[-3.5, 1.2, -2]} scale={0.55} speed={0.8} distort={0.5} />
            <GoldOrb position={[3.2, -1.0, -3]} scale={0.40} speed={1.3} distort={0.3} />
            <GoldOrb position={[0.5, 2.8, -4]} scale={0.25} speed={0.6} distort={0.6} />

            {/* Mannequin silhouettes */}
            <MannequinSilhouette position={[-3.2, 0, -1]} scale={0.9} opacity={0.18} speed={0.6} />
            <MannequinSilhouette position={[3.0, 0, -2]} scale={0.85} opacity={0.14} speed={0.8} />
            <MannequinSilhouette position={[0, 0.1, -3]} scale={1.0} opacity={0.10} speed={0.5} />
        </>
    );
}

// ─── Fallback while loading ────────────────────────────────────────────────────

function SceneFallback() {
    return (
        <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#0D0820] to-[#050505]" />
    );
}

// ─── HeroScene (exported) ─────────────────────────────────────────────────────

export default function HeroScene() {
    return (
        <div className="absolute inset-0 z-0">
            <Suspense fallback={<SceneFallback />}>
                <Canvas
                    camera={{ position: [0, 0.5, 8], fov: 45, near: 0.1, far: 100 }}
                    gl={{
                        antialias: true,
                        alpha: true,
                        powerPreference: 'high-performance',
                        logarithmicDepthBuffer: true,
                    }}
                    dpr={[1, 1.5]}          // cap pixel ratio for performance
                    shadows={false}
                    style={{ background: 'transparent' }}
                >
                    <SceneContents />
                </Canvas>
            </Suspense>

            {/* Vignette overlay */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,0,0,0.75) 100%)',
                }}
            />

            {/* Bottom fade into page */}
            <div
                className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
                style={{
                    background: 'linear-gradient(to bottom, transparent, #0A0A0A)',
                }}
            />
        </div>
    );
}