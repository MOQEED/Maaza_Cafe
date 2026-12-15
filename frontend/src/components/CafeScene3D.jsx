import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const SCENE_MOODS = {
  morning: {
    label: 'Morning',
    keyColor: 0xffedd5,
    rimColor: 0xfbbf24,
    ambientIntensity: 0.95,
    camPos: [0, 2.35, 4.35],
  },
  golden: {
    label: 'Golden',
    keyColor: 0xfbbf24,
    rimColor: 0xf97316,
    ambientIntensity: 0.8,
    camPos: [0.8, 2.15, 4.15],
  },
  night: {
    label: 'Evening',
    keyColor: 0xf59e0b,
    rimColor: 0xd97706,
    ambientIntensity: 0.65,
    camPos: [-0.8, 2.4, 4.4],
  },
};

function getMoodByTime() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'golden';
  return 'night';
}

export default function CafeScene3D() {
  const mountRef = useRef(null);
  const [mood, setMood] = useState(() => getMoodByTime());
  const moodRef = useRef(mood);
  const manualOverrideRef = useRef(false);
  const [webglError] = useState(() => {
    try {
      const canvas = document.createElement('canvas');
      return !(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch {
      return true;
    }
  });

  const sceneRefs = useRef({
    keyLight: null,
    rimLight: null,
    ambientLight: null,
    targetCamPos: new THREE.Vector3(...SCENE_MOODS[getMoodByTime()].camPos),
    isDragging: false,
    prevPointer: { x: 0, y: 0 },
    userRotY: 0.35,
    userRotX: 0.08,
  });

  // Auto-update mood based on real local time unless manually overridden
  useEffect(() => {
    const timer = setInterval(() => {
      if (!manualOverrideRef.current) {
        const current = getMoodByTime();
        setMood((prev) => (prev === current ? prev : current));
      }
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    moodRef.current = mood;
    const cfg = SCENE_MOODS[mood];
    const refs = sceneRefs.current;
    if (refs.keyLight && refs.rimLight && refs.ambientLight) {
      refs.keyLight.color.setHex(cfg.keyColor);
      refs.rimLight.color.setHex(cfg.rimColor);
      refs.ambientLight.intensity = cfg.ambientIntensity;
      refs.targetCamPos.set(...cfg.camPos);
    }
  }, [mood]);

  useEffect(() => {
    if (webglError) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let animationId;
    const disposables = [];

    try {
      const width = container.clientWidth || 360;
      const height = container.clientHeight || 280;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
      camera.position.set(...SCENE_MOODS[moodRef.current].camPos);
      camera.lookAt(0, 0.35, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xfff5e6, SCENE_MOODS[moodRef.current].ambientIntensity);
      scene.add(ambientLight);

      const keyLight = new THREE.SpotLight(SCENE_MOODS[moodRef.current].keyColor, 45, 20, Math.PI / 4, 0.55, 1.5);
      keyLight.position.set(3.2, 5.2, 3.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 512;
      keyLight.shadow.mapSize.height = 512;
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(SCENE_MOODS[moodRef.current].rimColor, 14, 14);
      rimLight.position.set(-3.2, 2.4, -2.5);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight(0xfde68a, 8, 12);
      fillLight.position.set(2.5, 1.0, 2.8);
      scene.add(fillLight);

      sceneRefs.current.keyLight = keyLight;
      sceneRefs.current.rimLight = rimLight;
      sceneRefs.current.ambientLight = ambientLight;

      const cafeGroup = new THREE.Group();
      scene.add(cafeGroup);

      // Marble Pedestal
      const pedestalGeo = new THREE.CylinderGeometry(1.48, 1.56, 0.14, 64);
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x1a130f,
        roughness: 0.25,
        metalness: 0.35,
      });
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.position.y = -0.22;
      pedestal.receiveShadow = true;
      cafeGroup.add(pedestal);
      disposables.push(pedestalGeo, pedestalMat);

      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf5b942,
        roughness: 0.22,
        metalness: 0.9,
      });
      const pedestalRimGeo = new THREE.TorusGeometry(1.49, 0.018, 16, 80);
      const pedestalRim = new THREE.Mesh(pedestalRimGeo, goldMat);
      pedestalRim.rotation.x = Math.PI / 2;
      pedestalRim.position.y = -0.15;
      cafeGroup.add(pedestalRim);
      disposables.push(pedestalRimGeo, goldMat);

      // Porcelain Saucer
      const saucerPoints = [
        new THREE.Vector2(0.0, -0.14),
        new THREE.Vector2(0.58, -0.14),
        new THREE.Vector2(0.95, -0.08),
        new THREE.Vector2(1.16, 0.02),
        new THREE.Vector2(1.14, 0.045),
        new THREE.Vector2(0.88, -0.04),
        new THREE.Vector2(0.45, -0.09),
        new THREE.Vector2(0.0, -0.09),
      ];
      const saucerGeo = new THREE.LatheGeometry(saucerPoints, 64);
      const porcelainMat = new THREE.MeshStandardMaterial({
        color: 0x261a14,
        roughness: 0.16,
        metalness: 0.18,
      });
      const saucer = new THREE.Mesh(saucerGeo, porcelainMat);
      saucer.castShadow = true;
      saucer.receiveShadow = true;
      cafeGroup.add(saucer);
      disposables.push(saucerGeo, porcelainMat);

      const saucerTrimGeo = new THREE.TorusGeometry(1.145, 0.015, 16, 80);
      const saucerTrim = new THREE.Mesh(saucerTrimGeo, goldMat);
      saucerTrim.rotation.x = Math.PI / 2;
      saucerTrim.position.y = 0.032;
      cafeGroup.add(saucerTrim);
      disposables.push(saucerTrimGeo);

      // Espresso Cup
      const cupPoints = [
        new THREE.Vector2(0.0, -0.08),
        new THREE.Vector2(0.42, -0.08),
        new THREE.Vector2(0.56, 0.08),
        new THREE.Vector2(0.68, 0.48),
        new THREE.Vector2(0.73, 0.92),
        new THREE.Vector2(0.69, 0.95),
        new THREE.Vector2(0.65, 0.91),
        new THREE.Vector2(0.59, 0.45),
        new THREE.Vector2(0.46, 0.06),
        new THREE.Vector2(0.0, 0.02),
      ];
      const cupGeo = new THREE.LatheGeometry(cupPoints, 64);
      const cupMat = new THREE.MeshStandardMaterial({
        color: 0xfbf7f0,
        roughness: 0.14,
        metalness: 0.08,
      });
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.castShadow = true;
      cup.receiveShadow = true;
      cafeGroup.add(cup);
      disposables.push(cupGeo, cupMat);

      const cupRimGeo = new THREE.TorusGeometry(0.71, 0.02, 16, 64);
      const cupRim = new THREE.Mesh(cupRimGeo, goldMat);
      cupRim.rotation.x = Math.PI / 2;
      cupRim.position.y = 0.935;
      cafeGroup.add(cupRim);
      disposables.push(cupRimGeo);

      const handleGeo = new THREE.TorusGeometry(0.28, 0.055, 20, 48, Math.PI * 1.15);
      const handle = new THREE.Mesh(handleGeo, goldMat);
      handle.position.set(0.68, 0.52, 0);
      handle.rotation.z = -Math.PI / 2.2;
      handle.castShadow = true;
      cafeGroup.add(handle);
      disposables.push(handleGeo);

      // Crema & Foam
      const coffeeGeo = new THREE.CylinderGeometry(0.64, 0.62, 0.04, 48);
      const coffeeMat = new THREE.MeshStandardMaterial({
        color: 0x3b1e0d,
        roughness: 0.25,
        metalness: 0.12,
      });
      const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
      coffee.position.y = 0.8;
      cafeGroup.add(coffee);
      disposables.push(coffeeGeo, coffeeMat);

      const cremaRingGeo = new THREE.RingGeometry(0.18, 0.54, 48);
      const cremaMat = new THREE.MeshStandardMaterial({
        color: 0xd99b52,
        roughness: 0.45,
        side: THREE.DoubleSide,
      });
      const cremaRing = new THREE.Mesh(cremaRingGeo, cremaMat);
      cremaRing.rotation.x = -Math.PI / 2;
      cremaRing.position.y = 0.822;
      cafeGroup.add(cremaRing);
      disposables.push(cremaRingGeo, cremaMat);

      const foamCenterGeo = new THREE.CircleGeometry(0.19, 32);
      const foamMat = new THREE.MeshStandardMaterial({
        color: 0xf7e7ce,
        roughness: 0.5,
      });
      const foamCenter = new THREE.Mesh(foamCenterGeo, foamMat);
      foamCenter.rotation.x = -Math.PI / 2;
      foamCenter.position.y = 0.824;
      cafeGroup.add(foamCenter);
      disposables.push(foamCenterGeo, foamMat);

      // Orbiting Coffee Beans
      const beanGeo = new THREE.SphereGeometry(0.08, 18, 14);
      beanGeo.scale(1.35, 0.72, 0.92);
      const beanMat = new THREE.MeshStandardMaterial({
        color: 0x432312,
        roughness: 0.32,
        metalness: 0.18,
      });
      disposables.push(beanGeo, beanMat);

      const beans = [
        { radius: 1.48, speed: 0.5, phase: 0, yBase: 0.22 },
        { radius: 1.56, speed: 0.4, phase: 1.5, yBase: 0.55 },
        { radius: 1.42, speed: 0.58, phase: 3.1, yBase: 0.8 },
        { radius: 1.6, speed: 0.36, phase: 4.6, yBase: 0.38 },
      ].map((b) => {
        const mesh = new THREE.Mesh(beanGeo, beanMat);
        mesh.castShadow = true;
        cafeGroup.add(mesh);
        return { mesh, ...b };
      });

      // Rising Steam
      const steamGeo = new THREE.SphereGeometry(0.06, 12, 12);
      const steamParticles = [];
      for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfef3c7,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
        });
        const p = new THREE.Mesh(steamGeo, mat);
        p.userData = {
          progress: i / 14,
          angle: (i / 14) * Math.PI * 2,
          radius: 0.08 + (i % 3) * 0.07,
          speed: 0.22 + (i % 3) * 0.05,
        };
        cafeGroup.add(p);
        steamParticles.push(p);
        disposables.push(mat);
      }
      disposables.push(steamGeo);

      const clock = new THREE.Clock();
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        camera.position.lerp(sceneRefs.current.targetCamPos, 0.05);
        camera.lookAt(0, 0.38, 0);

        if (!sceneRefs.current.isDragging) {
          sceneRefs.current.userRotY += 0.004;
        }
        cafeGroup.rotation.y += (sceneRefs.current.userRotY - cafeGroup.rotation.y) * 0.08;
        cafeGroup.rotation.x += (sceneRefs.current.userRotX - cafeGroup.rotation.x) * 0.08;
        cafeGroup.position.y = Math.sin(elapsed * 1.4) * 0.03;

        cremaRing.rotation.z = elapsed * 0.14;

        beans.forEach((b) => {
          const theta = elapsed * b.speed + b.phase;
          b.mesh.position.set(
            Math.cos(theta) * b.radius,
            b.yBase + Math.sin(elapsed * 1.8 + b.phase) * 0.07,
            Math.sin(theta) * b.radius
          );
          b.mesh.rotation.x = elapsed * 0.8 + b.phase;
          b.mesh.rotation.y = elapsed * 0.6;
        });

        steamParticles.forEach((p) => {
          p.userData.progress = (p.userData.progress + 0.005 * p.userData.speed * 4) % 1;
          const t = p.userData.progress;
          const swirl = p.userData.angle + t * 2.4;
          const spread = p.userData.radius + t * 0.2;
          p.position.set(Math.cos(swirl) * spread, 0.9 + t * 1.1, Math.sin(swirl) * spread);
          const scale = 0.55 + t * 1.5;
          p.scale.set(scale, scale * 1.2, scale);
          p.material.opacity = Math.sin(t * Math.PI) * 0.24;
        });

        renderer.render(scene, camera);
      };

      animate();

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      resizeObserver.observe(container);

      return () => {
        cancelAnimationFrame(animationId);
        resizeObserver.disconnect();
        disposables.forEach((d) => d.dispose && d.dispose());
        renderer.dispose();
      };
    } catch (err) {
      console.warn('WebGL 3D Scene fallback:', err);
    }
  }, [webglError]);

  const handlePointerDown = (e) => {
    sceneRefs.current.isDragging = true;
    sceneRefs.current.prevPointer = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!sceneRefs.current.isDragging) return;
    const dx = e.clientX - sceneRefs.current.prevPointer.x;
    const dy = e.clientY - sceneRefs.current.prevPointer.y;
    sceneRefs.current.userRotY += dx * 0.012;
    sceneRefs.current.userRotX = Math.max(-0.35, Math.min(0.45, sceneRefs.current.userRotX + dy * 0.008));
    sceneRefs.current.prevPointer = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    sceneRefs.current.isDragging = false;
  };

  return (
    <div className="relative w-full h-[260px] sm:h-[310px] lg:h-[340px] rounded-2xl bg-gradient-to-b from-white/5 to-black/35 border border-white/10 backdrop-blur-sm overflow-hidden flex flex-col justify-between select-none">
      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200/85">
          3D Interactive Espresso
        </span>
        <span className="text-[11px] text-white/60 font-medium">
          Drag to rotate
        </span>
      </div>

      {webglError ? (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-amber-200 gap-2 py-8">
          <span className="text-5xl">☕</span>
          <span className="text-xs font-semibold text-white/80">Maaza Signature Espresso</span>
        </div>
      ) : (
        <div
          ref={mountRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative z-10 flex-1 w-full cursor-grab active:cursor-grabbing touch-none"
          title="Drag to rotate the 3D espresso cup"
        />
      )}

      <div className="relative z-10 px-4 pb-3.5 flex items-center justify-center gap-2">
        {Object.entries(SCENE_MOODS).map(([key, cfg]) => {
          const active = mood === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                manualOverrideRef.current = true;
                setMood(key);
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wide transition-all cursor-pointer ${
                active
                  ? 'bg-[#ea580c] text-white shadow-sm'
                  : 'bg-white/10 hover:bg-white/20 text-white/75'
              }`}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
