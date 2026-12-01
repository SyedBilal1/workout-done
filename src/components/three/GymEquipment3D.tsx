import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from './FiberCanvas';
import type { EquipmentSetup3D, Vec3Tuple } from '@/types/biomechanics3D';
import type { SkeletonWorldPositions } from '@/utils/biomechanicsEngine';

export interface GymEquipment3DProps {
  equipment: EquipmentSetup3D;
  worldPositions: SkeletonWorldPositions;
  isDark: boolean;
}

// Animated Treadmill belt slats driven at 60fps
function AnimatedTreadmillBeltSlats({
  speedMph,
  material,
}: {
  speedMph: number;
  material: THREE.Material;
}): React.JSX.Element {
  const slatRefs = useRef<(THREE.Mesh | null)[]>([]);
  const phaseRef = useRef(0);
  const slatCount = 10;
  const deckLen = 1.46;

  useFrame((_, delta) => {
    const velocity = Math.max(0.35, speedMph * 0.28);
    phaseRef.current = (phaseRef.current + delta * velocity) % (deckLen / slatCount);
    for (let i = 0; i < slatCount; i++) {
      const m = slatRefs.current[i];
      if (!m) continue;
      // Belt moves backward (-Z) as athlete strides forward (+Z)
      const rawZ = 0.73 - (i * (deckLen / slatCount) + phaseRef.current);
      const wrappedZ = rawZ < -0.73 ? rawZ + deckLen : rawZ;
      m.position.z = wrappedZ;
    }
  });

  return (
    <group position={[0, 0.033, 0]}>
      {Array.from({ length: slatCount }).map((_, idx) => (
        <mesh
          key={`tread-slat-${idx}`}
          ref={(el) => {
            slatRefs.current[idx] = el;
          }}
          position={[0, 0, 0.73 - idx * (deckLen / slatCount)]}
          material={material}
        >
          <boxGeometry args={[0.48, 0.005, 0.018]} />
        </mesh>
      ))}
    </group>
  );
}

// High-frequency vibrating belt & motor housing for Standing Belt Fit Massager
function AnimatedFitMassagerBelt({
  beltY,
  bodyTargetZ,
  intensity,
  beltMat,
  chromeMat,
}: {
  beltY: number;
  bodyTargetZ: number;
  intensity: 'Low' | 'Medium' | 'High';
  beltMat: THREE.Material;
  chromeMat: THREE.Material;
}): React.JSX.Element {
  const groupRef = useRef<THREE.Group | null>(null);
  const clockRef = useRef(0);

  useFrame((_, delta) => {
    const freq = intensity === 'High' ? 46 : intensity === 'Medium' ? 32 : 20;
    const amp = intensity === 'High' ? 0.0085 : intensity === 'Medium' ? 0.0055 : 0.003;
    clockRef.current += delta * freq;
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(clockRef.current) * amp;
      groupRef.current.position.z = Math.cos(clockRef.current * 1.3) * (amp * 0.65);
    }
  });

  const motorZ = 0.56;
  const wrapDepth = Math.max(0.18, motorZ - bodyTargetZ + 0.14);

  return (
    <group ref={groupRef}>
      {/* Left & Right Oscillating Belt Straps from Motor Arms Around Target Muscle */}
      <mesh position={[0.17, beltY, (motorZ + bodyTargetZ - 0.12) * 0.5]} material={beltMat}>
        <boxGeometry args={[0.012, 0.085, wrapDepth]} />
      </mesh>
      <mesh position={[-0.17, beltY, (motorZ + bodyTargetZ - 0.12) * 0.5]} material={beltMat}>
        <boxGeometry args={[0.012, 0.085, wrapDepth]} />
      </mesh>
      {/* Posterior/Anterior Contoured Massage Pad Contacting Target Body Zone */}
      <mesh position={[0, beltY, bodyTargetZ - 0.13]} material={beltMat}>
        <boxGeometry args={[0.35, 0.095, 0.024]} />
      </mesh>
      {/* Chrome Eccentric Cam Pins on Motor Head */}
      <mesh position={[0.16, beltY, motorZ - 0.04]} material={chromeMat}>
        <cylinderGeometry args={[0.014, 0.014, 0.06, 10]} />
      </mesh>
      <mesh position={[-0.16, beltY, motorZ - 0.04]} material={chromeMat}>
        <cylinderGeometry args={[0.014, 0.014, 0.06, 10]} />
      </mesh>
    </group>
  );
}

// Helper component that renders a 3D cylinder segment between any two world-space points A and B
function WorldSegmentCylinder({
  from,
  to,
  radius,
  material,
}: {
  from: Vec3Tuple;
  to: Vec3Tuple;
  radius: number;
  material: THREE.Material;
}): React.JSX.Element | null {
  const a = new THREE.Vector3(from[0], from[1], from[2]);
  const b = new THREE.Vector3(to[0], to[1], to[2]);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 0.005) return null;

  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  );
  const euler = new THREE.Euler().setFromQuaternion(quat);

  return (
    <mesh position={[mid.x, mid.y, mid.z]} rotation={[euler.x, euler.y, euler.z]} material={material}>
      <cylinderGeometry args={[radius, radius, len, 10]} />
    </mesh>
  );
}

export function GymEquipment3D({
  equipment,
  worldPositions,
  isDark,
}: GymEquipment3DProps): React.JSX.Element {
  const mats = useMemo(() => {
    const steelFrame = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#334155'),
      roughness: 0.38,
      metalness: 0.72,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#CBD5E1'),
      roughness: 0.22,
      metalness: 0.88,
    });
    const padLeather = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0F172A'),
      roughness: 0.74,
      metalness: 0.08,
    });
    const plateIron = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#111827'),
      roughness: 0.62,
      metalness: 0.42,
    });
    const cableWire = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#94A3B8'),
      roughness: 0.3,
      metalness: 0.8,
    });
    const matSurface = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isDark ? '#1E293B' : '#CBD5E1'),
      roughness: 0.88,
      metalness: 0.04,
    });
    const floorPlane = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isDark ? '#0B1120' : '#E2E8F0'),
      roughness: 0.94,
      metalness: 0.02,
    });
    const accentGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3B82F6'),
      emissive: new THREE.Color('#2563EB'),
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.2,
    });
    const beltStrap = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1E40AF'),
      emissive: new THREE.Color('#1D4ED8'),
      emissiveIntensity: 0.22,
      roughness: 0.52,
      metalness: 0.15,
    });

    return {
      steelFrame,
      chrome,
      padLeather,
      plateIron,
      cableWire,
      matSurface,
      floorPlane,
      accentGlow,
      beltStrap,
    };
  }, [isDark]);

  const { apparatus, implement } = equipment;

  // Compute Barbell / EZ-Bar orientation & center from hands or upper-trap shelf
  const barbellTransform = useMemo(() => {
    if (
      implement !== 'barbell_back' &&
      implement !== 'barbell_hands' &&
      implement !== 'ez_curl_bar'
    ) {
      return null;
    }

    const pR = new THREE.Vector3(...worldPositions.handGripR);
    const pL = new THREE.Vector3(...worldPositions.handGripL);

    const center =
      implement === 'barbell_back'
        ? new THREE.Vector3(...worldPositions.trapShelf)
        : new THREE.Vector3().addVectors(pL, pR).multiplyScalar(0.5);

    const axis = new THREE.Vector3().subVectors(pL, pR);
    if (axis.lengthSq() < 1e-4) axis.set(1, 0, 0);
    axis.normalize();

    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
    const euler = new THREE.Euler().setFromQuaternion(quat);

    return {
      position: [center.x, center.y, center.z] as Vec3Tuple,
      rotation: [euler.x, euler.y, euler.z] as Vec3Tuple,
    };
  }, [implement, worldPositions.handGripL, worldPositions.handGripR, worldPositions.trapShelf]);

  return (
    <group>
      {/* Studio Ground Plane (y = -0.008) & Non-Slip Training Mat (top flush at y = 0.000) */}
      <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.floorPlane}>
        <circleGeometry args={[3.4, 48]} />
      </mesh>
      <mesh position={[0, -0.005, 0]} material={mats.matSurface}>
        <boxGeometry args={[1.05, 0.01, 2.15]} />
      </mesh>

      {/* ==================== 1. DECLINE ABDOMINAL BENCH (-30°) ==================== */}
      {apparatus === 'decline_bench' ? (
        <group>
          {/* Sloped Back Pad (-28° tilt: high knee apex at z=+0.36, y=0.58 down to head end z=-0.52, y=0.12) */}
          <mesh
            position={[0, 0.35, -0.09]}
            rotation={[-28 * (Math.PI / 180), 0, 0]}
            material={mats.padLeather}
          >
            <boxGeometry args={[0.32, 0.06, 1.02]} />
          </mesh>
          {/* Main Steel Spine Beam */}
          <mesh
            position={[0, 0.30, -0.06]}
            rotation={[-28 * (Math.PI / 180), 0, 0]}
            material={mats.steelFrame}
          >
            <boxGeometry args={[0.06, 0.05, 1.18]} />
          </mesh>
          {/* Front Tall A-Frame Leg */}
          <mesh position={[0, 0.29, 0.36]} rotation={[-0.18, 0, 0]} material={mats.steelFrame}>
            <boxGeometry args={[0.055, 0.59, 0.055]} />
          </mesh>
          <mesh position={[0, 0.02, 0.42]} material={mats.steelFrame}>
            <boxGeometry args={[0.52, 0.04, 0.06]} />
          </mesh>
          {/* Rear Low Foot */}
          <mesh position={[0, 0.07, -0.52]} rotation={[0.25, 0, 0]} material={mats.steelFrame}>
            <boxGeometry args={[0.055, 0.15, 0.055]} />
          </mesh>
          <mesh position={[0, 0.02, -0.55]} material={mats.steelFrame}>
            <boxGeometry args={[0.48, 0.04, 0.06]} />
          </mesh>
          {/* Knee & Ankle Foam Roller Foot-Lock Assembly */}
          <mesh position={[0, 0.54, 0.46]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[0.014, 0.014, 0.44, 12]} />
          </mesh>
          {[-0.13, 0.13].map((rx) => (
            <mesh
              key={`top-roller-${rx}`}
              position={[rx, 0.54, 0.46]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.padLeather}
            >
              <cylinderGeometry args={[0.048, 0.048, 0.13, 16]} />
            </mesh>
          ))}
          <mesh position={[0, 0.34, 0.58]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[0.014, 0.014, 0.44, 12]} />
          </mesh>
          {[-0.13, 0.13].map((rx) => (
            <mesh
              key={`ankle-roller-${rx}`}
              position={[rx, 0.34, 0.58]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.padLeather}
            >
              <cylinderGeometry args={[0.046, 0.046, 0.13, 16]} />
            </mesh>
          ))}
          {WorldSegmentCylinder({
            from: [0, 0.54, 0.44],
            to: [0, 0.34, 0.58],
            radius: 0.02,
            material: mats.steelFrame,
          })}
        </group>
      ) : null}

      {/* ==================== 2. FLAT OLYMPIC BENCH ==================== */}
      {apparatus === 'flat_bench' ? (
        <group>
          <mesh position={[0, 0.43, -0.10]} material={mats.padLeather}>
            <boxGeometry args={[0.31, 0.065, 1.22]} />
          </mesh>
          <mesh position={[0, 0.375, -0.10]} material={mats.steelFrame}>
            <boxGeometry args={[0.06, 0.05, 1.16]} />
          </mesh>
          {[-0.56, 0.36].map((lz) => (
            <group key={`flat-leg-${lz}`}>
              <mesh position={[0, 0.19, lz]} material={mats.steelFrame}>
                <boxGeometry args={[0.06, 0.38, 0.06]} />
              </mesh>
              <mesh position={[0, 0.02, lz]} material={mats.steelFrame}>
                <boxGeometry args={[0.52, 0.04, 0.07]} />
              </mesh>
            </group>
          ))}
          {/* Bench Rack Uprights */}
          {[-0.56, 0.56].map((ux) => (
            <mesh key={`upright-${ux}`} position={[ux, 0.62, -0.56]} material={mats.steelFrame}>
              <boxGeometry args={[0.055, 1.24, 0.055]} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* ==================== 3. INCLINE BENCH (+30°) ==================== */}
      {apparatus === 'incline_bench' ? (
        <group>
          {/* Seat Pad */}
          <mesh position={[0, 0.42, 0.22]} rotation={[-0.14, 0, 0]} material={mats.padLeather}>
            <boxGeometry args={[0.31, 0.06, 0.34]} />
          </mesh>
          {/* 30° Inclined Backrest */}
          <mesh
            position={[0, 0.66, -0.20]}
            rotation={[1.02, 0, 0]}
            material={mats.padLeather}
          >
            <boxGeometry args={[0.31, 0.06, 0.86]} />
          </mesh>
          <mesh position={[0, 0.21, 0.22]} material={mats.steelFrame}>
            <boxGeometry args={[0.06, 0.42, 0.06]} />
          </mesh>
          <mesh position={[0, 0.33, -0.28]} rotation={[0.35, 0, 0]} material={mats.steelFrame}>
            <boxGeometry args={[0.06, 0.68, 0.06]} />
          </mesh>
          <mesh position={[0, 0.02, -0.38]} material={mats.steelFrame}>
            <boxGeometry args={[0.54, 0.04, 0.07]} />
          </mesh>
          <mesh position={[0, 0.02, 0.24]} material={mats.steelFrame}>
            <boxGeometry args={[0.54, 0.04, 0.07]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 4. OVERHEAD PULL-UP BAR RIG ==================== */}
      {apparatus === 'pullup_bar' ? (
        <group>
          {[-0.64, 0.64].map((px) => (
            <group key={`rig-${px}`}>
              <mesh position={[px, 1.12, 0]} material={mats.steelFrame}>
                <boxGeometry args={[0.06, 2.24, 0.06]} />
              </mesh>
              <mesh position={[px, 0.02, 0]} material={mats.steelFrame}>
                <boxGeometry args={[0.12, 0.04, 0.88]} />
              </mesh>
            </group>
          ))}
          {/* Horizontal Knurled Pull-Up Bar at y = 2.18m */}
          <mesh position={[0, 2.18, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[0.018, 0.018, 1.28, 16]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 5. CAPTAIN'S CHAIR / VERTICAL KNEE RAISE ==================== */}
      {apparatus === 'captains_chair' ? (
        <group>
          {[-0.31, 0.31].map((cx) => (
            <group key={`chair-${cx}`}>
              {/* Rear Vertical Upright */}
              <mesh position={[cx, 0.84, -0.22]} material={mats.steelFrame}>
                <boxGeometry args={[0.055, 1.68, 0.055]} />
              </mesh>
              {/* Base Runner */}
              <mesh position={[cx, 0.02, 0.05]} material={mats.steelFrame}>
                <boxGeometry args={[0.07, 0.04, 0.82]} />
              </mesh>
              {/* Horizontal Arm Support Boom */}
              <mesh position={[cx, 1.22, 0.02]} material={mats.steelFrame}>
                <boxGeometry args={[0.05, 0.045, 0.48]} />
              </mesh>
              {/* Forearm Cushion Pad */}
              <mesh position={[cx * 0.88, 1.26, 0.02]} material={mats.padLeather}>
                <boxGeometry args={[0.11, 0.045, 0.36]} />
              </mesh>
              {/* Vertical Hand Grip Post */}
              <mesh position={[cx * 0.88, 1.35, 0.21]} material={mats.chrome}>
                <cylinderGeometry args={[0.016, 0.016, 0.16, 12]} />
              </mesh>
              {/* Step-up Foot Peg */}
              <mesh
                position={[cx + (cx > 0 ? 0.07 : -0.07), 0.38, 0.05]}
                rotation={[0, 0, Math.PI / 2]}
                material={mats.chrome}
              >
                <cylinderGeometry args={[0.016, 0.016, 0.12, 10]} />
              </mesh>
            </group>
          ))}
          {/* Lumbar / Thoracic Backrest Pad */}
          <mesh position={[0, 1.38, -0.155]} material={mats.padLeather}>
            <boxGeometry args={[0.32, 0.52, 0.065]} />
          </mesh>
          <mesh position={[0, 0.85, -0.22]} material={mats.steelFrame}>
            <boxGeometry args={[0.58, 0.05, 0.05]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 6. CABLE PULLEY TOWER (HIGH OR LOW) ==================== */}
      {apparatus === 'cable_pulley_high' || apparatus === 'cable_pulley_low' ? (
        <group>
          {(() => {
            const towerZ = 0.86;
            const defaultAnchor: Vec3Tuple =
              apparatus === 'cable_pulley_high' ? [0, 1.96, 0.62] : [0, 0.32, 0.72];
            const anchor = equipment.pulleyAnchorWorld ?? defaultAnchor;

            return (
              <>
                {/* Main Vertical Column */}
                <mesh position={[0, 1.06, towerZ]} material={mats.steelFrame}>
                  <boxGeometry args={[0.14, 2.12, 0.10]} />
                </mesh>
                {/* Base Stabilizer */}
                <mesh position={[0, 0.02, towerZ - 0.12]} material={mats.steelFrame}>
                  <boxGeometry args={[0.64, 0.04, 0.56]} />
                </mesh>
                {/* Chrome Weight-Stack Guide Rods */}
                {[-0.08, 0.08].map((gx) => (
                  <mesh key={`rod-${gx}`} position={[gx, 0.98, towerZ - 0.12]} material={mats.chrome}>
                    <cylinderGeometry args={[0.01, 0.01, 1.85, 10]} />
                  </mesh>
                ))}
                {/* Weight Stack Plates */}
                {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                  <mesh
                    key={`stack-${idx}`}
                    position={[0, 0.14 + idx * 0.055, towerZ - 0.12]}
                    material={mats.plateIron}
                  >
                    <boxGeometry args={[0.26, 0.042, 0.12]} />
                  </mesh>
                ))}
                {/* Overhead Boom to High Pulley */}
                <mesh position={[0, 2.04, towerZ - 0.14]} rotation={[0.15, 0, 0]} material={mats.steelFrame}>
                  <boxGeometry args={[0.08, 0.06, 0.42]} />
                </mesh>
                {/* Pulley Wheel at Anchor */}
                <mesh position={anchor} rotation={[0, Math.PI / 2, 0]} material={mats.chrome}>
                  <cylinderGeometry args={[0.055, 0.055, 0.028, 18]} />
                </mesh>

                {/* LIVE DYNAMIC CABLE LINE FROM PULLEY SHEAVE TO HANDS */}
                {WorldSegmentCylinder({
                  from: anchor,
                  to: worldPositions.handMidpoint,
                  radius: 0.0055,
                  material: mats.cableWire,
                })}

                {/* Rope Split / V-Handle to Left & Right Hands */}
                {implement === 'cable_rope' ? (
                  <>
                    {WorldSegmentCylinder({
                      from: worldPositions.handMidpoint,
                      to: worldPositions.handGripL,
                      radius: 0.011,
                      material: mats.padLeather,
                    })}
                    {WorldSegmentCylinder({
                      from: worldPositions.handMidpoint,
                      to: worldPositions.handGripR,
                      radius: 0.011,
                      material: mats.padLeather,
                    })}
                    <mesh position={worldPositions.handGripL} material={mats.plateIron}>
                      <sphereGeometry args={[0.024, 10, 10]} />
                    </mesh>
                    <mesh position={worldPositions.handGripR} material={mats.plateIron}>
                      <sphereGeometry args={[0.024, 10, 10]} />
                    </mesh>
                  </>
                ) : (
                  WorldSegmentCylinder({
                    from: worldPositions.handGripR,
                    to: worldPositions.handGripL,
                    radius: 0.014,
                    material: mats.chrome,
                  })
                )}

                {/* Low Row Footrest Plate when seated */}
                {apparatus === 'cable_pulley_low' ? (
                  <mesh position={[0, 0.14, 0.56]} rotation={[-0.25, 0, 0]} material={mats.steelFrame}>
                    <boxGeometry args={[0.38, 0.24, 0.03]} />
                  </mesh>
                ) : null}
              </>
            );
          })()}
        </group>
      ) : null}

      {/* ==================== 7. ELEVATED CALF BLOCK ==================== */}
      {apparatus === 'calf_block' ? (
        <mesh position={[0, 0.045, 0.09]} material={mats.steelFrame}>
          <boxGeometry args={[0.52, 0.09, 0.22]} />
        </mesh>
      ) : null}

      {/* ==================== 8. PREACHER CURL BENCH ==================== */}
      {apparatus === 'preacher_bench' ? (
        <group>
          <mesh position={[0, 0.44, -0.26]} material={mats.padLeather}>
            <boxGeometry args={[0.30, 0.06, 0.32]} />
          </mesh>
          <mesh position={[0, 0.22, -0.26]} material={mats.steelFrame}>
            <boxGeometry args={[0.06, 0.44, 0.06]} />
          </mesh>
          <mesh position={[0, 0.84, 0.16]} rotation={[0.58, 0, 0]} material={mats.padLeather}>
            <boxGeometry args={[0.56, 0.34, 0.07]} />
          </mesh>
          <mesh position={[0, 0.44, 0.18]} material={mats.steelFrame}>
            <boxGeometry args={[0.06, 0.88, 0.06]} />
          </mesh>
          <mesh position={[0, 0.02, -0.04]} material={mats.steelFrame}>
            <boxGeometry args={[0.56, 0.04, 0.82]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 9. 45° ROMAN CHAIR / HYPEREXTENSION BENCH ==================== */}
      {apparatus === 'roman_chair' ? (
        <group>
          <mesh position={[0, 0.44, -0.06]} rotation={[-0.78, 0, 0]} material={mats.steelFrame}>
            <boxGeometry args={[0.07, 0.96, 0.06]} />
          </mesh>
          {[-0.14, 0.14].map((px) => (
            <mesh key={`rc-pad-${px}`} position={[px, 0.74, 0.18]} rotation={[-0.72, 0, 0]} material={mats.padLeather}>
              <boxGeometry args={[0.18, 0.08, 0.26]} />
            </mesh>
          ))}
          <mesh position={[0, 0.22, -0.38]} rotation={[0, 0, Math.PI / 2]} material={mats.padLeather}>
            <cylinderGeometry args={[0.055, 0.055, 0.44, 16]} />
          </mesh>
          <mesh position={[0, 0.02, -0.10]} material={mats.steelFrame}>
            <boxGeometry args={[0.58, 0.04, 0.96]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 10. PARALLEL DIP STATION ==================== */}
      {apparatus === 'dip_bars' ? (
        <group>
          {[-0.29, 0.29].map((dx) => (
            <group key={`dip-${dx}`}>
              <mesh position={[dx, 0.62, -0.22]} material={mats.steelFrame}>
                <boxGeometry args={[0.055, 1.24, 0.055]} />
              </mesh>
              <mesh position={[dx, 1.22, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
                <cylinderGeometry args={[0.02, 0.02, 0.56, 14]} />
              </mesh>
              <mesh position={[dx, 0.02, 0]} material={mats.steelFrame}>
                <boxGeometry args={[0.08, 0.04, 0.86]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.55, -0.22]} material={mats.steelFrame}>
            <boxGeometry args={[0.58, 0.05, 0.05]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 11. DUAL CABLE CROSSOVER PORTAL ==================== */}
      {apparatus === 'cable_crossover_dual' ? (
        <group>
          {[-0.92, 0.92].map((cx) => {
            const pulleyY = equipment.pulleyAnchorWorld?.[1] ?? 1.48;
            const anchor: Vec3Tuple = [cx * 0.92, pulleyY, -0.24];
            const handTarget = cx > 0 ? worldPositions.handGripL : worldPositions.handGripR;
            return (
              <group key={`cc-col-${cx}`}>
                <mesh position={[cx, 1.12, -0.26]} material={mats.steelFrame}>
                  <boxGeometry args={[0.10, 2.24, 0.10]} />
                </mesh>
                <mesh position={[cx, 0.02, -0.26]} material={mats.steelFrame}>
                  <boxGeometry args={[0.38, 0.04, 0.64]} />
                </mesh>
                <mesh position={anchor} material={mats.chrome}>
                  <sphereGeometry args={[0.045, 12, 12]} />
                </mesh>
                {WorldSegmentCylinder({
                  from: anchor,
                  to: handTarget,
                  radius: 0.005,
                  material: mats.cableWire,
                })}
                <mesh position={handTarget} material={mats.padLeather}>
                  <torusGeometry args={[0.042, 0.009, 8, 16]} />
                </mesh>
              </group>
            );
          })}
          <mesh position={[0, 2.22, -0.26]} material={mats.steelFrame}>
            <boxGeometry args={[1.92, 0.07, 0.08]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 12. LAT PULLDOWN MACHINE ==================== */}
      {apparatus === 'lat_pulldown_machine' ? (
        <group>
          <mesh position={[0, 1.14, 0.58]} material={mats.steelFrame}>
            <boxGeometry args={[0.14, 2.28, 0.10]} />
          </mesh>
          <mesh position={[0, 2.22, 0.30]} material={mats.steelFrame}>
            <boxGeometry args={[0.09, 0.07, 0.64]} />
          </mesh>
          <mesh position={[0, 0.44, 0.02]} material={mats.padLeather}>
            <boxGeometry args={[0.32, 0.06, 0.42]} />
          </mesh>
          <mesh position={[0, 0.22, 0.02]} material={mats.steelFrame}>
            <boxGeometry args={[0.07, 0.44, 0.07]} />
          </mesh>
          {/* Thigh Lockdown Foam Rollers */}
          {[-0.14, 0.14].map((rx) => (
            <mesh
              key={`lat-thigh-${rx}`}
              position={[rx, 0.60, 0.18]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.padLeather}
            >
              <cylinderGeometry args={[0.048, 0.048, 0.14, 14]} />
            </mesh>
          ))}
          {WorldSegmentCylinder({
            from: [0, 2.18, 0.06],
            to: worldPositions.handMidpoint,
            radius: 0.0055,
            material: mats.cableWire,
          })}
          {/* Wide Cambered Lat Pulldown Bar */}
          <mesh
            position={worldPositions.handMidpoint}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.chrome}
          >
            <cylinderGeometry args={[0.014, 0.014, 1.06, 14]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 13. SELECTORIZED PRESS / PEC DECK / SHOULDER MACHINES ==================== */}
      {apparatus === 'chest_press_machine' ||
      apparatus === 'pec_deck_machine' ||
      apparatus === 'shoulder_press_machine' ? (
        <group>
          {/* Weight Stack Tower */}
          <mesh position={[0.48, 0.96, -0.36]} material={mats.steelFrame}>
            <boxGeometry args={[0.32, 1.92, 0.18]} />
          </mesh>
          <mesh position={[0, 1.02, -0.28]} material={mats.steelFrame}>
            <boxGeometry args={[0.12, 2.04, 0.10]} />
          </mesh>
          {/* Seat & Upright Ergonomic Backrest */}
          <mesh position={[0, 0.44, -0.02]} material={mats.padLeather}>
            <boxGeometry args={[0.34, 0.065, 0.38]} />
          </mesh>
          <mesh position={[0, 0.92, -0.19]} rotation={[0.08, 0, 0]} material={mats.padLeather}>
            <boxGeometry args={[0.34, 0.78, 0.07]} />
          </mesh>
          {/* Overhead Pivot Arms Tracking Athlete Hands */}
          {WorldSegmentCylinder({
            from: [0.28, 1.68, -0.18],
            to: worldPositions.handGripL,
            radius: 0.018,
            material: mats.steelFrame,
          })}
          {WorldSegmentCylinder({
            from: [-0.28, 1.68, -0.18],
            to: worldPositions.handGripR,
            radius: 0.018,
            material: mats.steelFrame,
          })}
        </group>
      ) : null}

      {/* ==================== 14. 45° LEG PRESS & HACK SQUAT SLED ==================== */}
      {apparatus === 'leg_press_45' || apparatus === 'hack_squat_machine' ? (
        <group>
          <mesh position={[0, 0.02, 0]} material={mats.steelFrame}>
            <boxGeometry args={[0.78, 0.04, 1.85]} />
          </mesh>
          {/* 45° Chrome Linear Sled Rails */}
          {[-0.32, 0.32].map((rx) => (
            <mesh
              key={`sled-rail-${rx}`}
              position={[rx, 0.58, 0.18]}
              rotation={[-0.74, 0, 0]}
              material={mats.chrome}
            >
              <cylinderGeometry args={[0.018, 0.018, 1.65, 12]} />
            </mesh>
          ))}
          {apparatus === 'leg_press_45' ? (
            <>
              <mesh position={[0, 0.24, -0.44]} rotation={[0.55, 0, 0]} material={mats.padLeather}>
                <boxGeometry args={[0.42, 0.62, 0.07]} />
              </mesh>
              <mesh
                position={[
                  0,
                  (worldPositions.soleL[1] + worldPositions.soleR[1]) * 0.5 + 0.04,
                  (worldPositions.soleL[2] + worldPositions.soleR[2]) * 0.5 + 0.06,
                ]}
                rotation={[-0.74, 0, 0]}
                material={mats.plateIron}
              >
                <boxGeometry args={[0.68, 0.52, 0.045]} />
              </mesh>
            </>
          ) : (
            <mesh position={[0, 0.72, -0.18]} rotation={[0.42, 0, 0]} material={mats.padLeather}>
              <boxGeometry args={[0.44, 0.88, 0.07]} />
            </mesh>
          )}
        </group>
      ) : null}

      {/* ==================== 15. LEG EXTENSION / LEG CURL / HIP ABDUCTOR ==================== */}
      {apparatus === 'leg_extension_curl_machine' || apparatus === 'hip_abductor_machine' ? (
        <group>
          <mesh position={[0.46, 0.82, -0.22]} material={mats.steelFrame}>
            <boxGeometry args={[0.30, 1.64, 0.18]} />
          </mesh>
          <mesh position={[0, 0.46, -0.04]} material={mats.padLeather}>
            <boxGeometry args={[0.38, 0.07, 0.42]} />
          </mesh>
          <mesh position={[0, 0.86, -0.24]} rotation={[0.14, 0, 0]} material={mats.padLeather}>
            <boxGeometry args={[0.36, 0.68, 0.07]} />
          </mesh>
          <mesh position={[0, 0.23, -0.08]} material={mats.steelFrame}>
            <boxGeometry args={[0.08, 0.46, 0.52]} />
          </mesh>
          {apparatus === 'leg_extension_curl_machine' ? (
            <mesh
              position={[
                0,
                (worldPositions.joints.ankleL[1] + worldPositions.joints.ankleR[1]) * 0.5 + 0.04,
                (worldPositions.joints.ankleL[2] + worldPositions.joints.ankleR[2]) * 0.5 + 0.05,
              ]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.padLeather}
            >
              <cylinderGeometry args={[0.048, 0.048, 0.46, 16]} />
            </mesh>
          ) : null}
        </group>
      ) : null}

      {/* ==================== 16. COMMERCIAL SMITH MACHINE ==================== */}
      {apparatus === 'smith_machine' ? (
        <group>
          {[-0.68, 0.68].map((sx) => (
            <group key={`smith-${sx}`}>
              <mesh position={[sx, 1.12, 0]} material={mats.steelFrame}>
                <boxGeometry args={[0.07, 2.24, 0.07]} />
              </mesh>
              <mesh position={[sx * 0.88, 1.12, 0]} material={mats.chrome}>
                <cylinderGeometry args={[0.015, 0.015, 2.18, 12]} />
              </mesh>
              <mesh position={[sx, 0.02, 0]} material={mats.steelFrame}>
                <boxGeometry args={[0.12, 0.04, 1.05]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 2.22, 0]} material={mats.steelFrame}>
            <boxGeometry args={[1.44, 0.07, 0.08]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 17. MOTORIZED COMMERCIAL TREADMILL (ANIMATED BELT + INCLINE) ==================== */}
      {apparatus === 'treadmill' ? (
        <group>
          {(() => {
            const inclinePct = equipment.treadmillInclinePct ?? 8;
            const inclineRad = Math.atan(inclinePct / 100);
            const speedMph = equipment.treadmillSpeedMph ?? 3.5;

            return (
              <group>
                {/* Inclined Running Deck & Moving Belt */}
                <group position={[0, 0.07, 0.02]} rotation={[-inclineRad, 0, 0]}>
                  <mesh material={mats.steelFrame}>
                    <boxGeometry args={[0.68, 0.06, 1.62]} />
                  </mesh>
                  <mesh position={[0, 0.031, 0]} material={mats.plateIron}>
                    <boxGeometry args={[0.50, 0.006, 1.50]} />
                  </mesh>
                  {/* Side Foot Rails */}
                  {[-0.295, 0.295].map((rx) => (
                    <mesh key={`rail-${rx}`} position={[rx, 0.034, 0]} material={mats.chrome}>
                      <boxGeometry args={[0.07, 0.01, 1.58]} />
                    </mesh>
                  ))}
                  <AnimatedTreadmillBeltSlats speedMph={speedMph} material={mats.cableWire} />
                </group>

                {/* Front Motor Hood */}
                <mesh position={[0, 0.16, 0.78]} material={mats.steelFrame}>
                  <boxGeometry args={[0.70, 0.22, 0.28]} />
                </mesh>

                {/* Console Masts & Side Safety Handrails */}
                {[-0.31, 0.31].map((mx) => (
                  <group key={`tm-mast-${mx}`}>
                    <mesh position={[mx, 0.68, 0.68]} rotation={[-0.18, 0, 0]} material={mats.steelFrame}>
                      <boxGeometry args={[0.055, 1.18, 0.065]} />
                    </mesh>
                    <mesh position={[mx, 1.04, 0.36]} rotation={[0.08, 0, 0]} material={mats.padLeather}>
                      <boxGeometry args={[0.045, 0.045, 0.56]} />
                    </mesh>
                  </group>
                ))}

                {/* Touchscreen Telemetry Console */}
                <mesh position={[0, 1.28, 0.58]} rotation={[-0.45, 0, 0]} material={mats.padLeather}>
                  <boxGeometry args={[0.64, 0.30, 0.05]} />
                </mesh>
                <mesh position={[0, 1.29, 0.555]} rotation={[-0.45, 0, 0]} material={mats.accentGlow}>
                  <boxGeometry args={[0.46, 0.19, 0.01]} />
                </mesh>
              </group>
            );
          })()}
        </group>
      ) : null}

      {/* ==================== 18. ROWING ERGOMETER (SLIDING SEAT + FLYWHEEL + LIVE CHAIN) ==================== */}
      {apparatus === 'rowing_ergometer' ? (
        <group>
          {/* Aluminum Monorail Slide Beam */}
          <mesh position={[0, 0.24, -0.05]} material={mats.chrome}>
            <boxGeometry args={[0.07, 0.05, 1.68]} />
          </mesh>
          <mesh position={[0, 0.12, -0.78]} material={mats.steelFrame}>
            <boxGeometry args={[0.46, 0.24, 0.08]} />
          </mesh>
          <mesh position={[0, 0.18, 0.68]} material={mats.steelFrame}>
            <boxGeometry args={[0.52, 0.36, 0.10]} />
          </mesh>
          {/* Sliding Seat Tracking Athlete Pelvis Z */}
          <mesh
            position={[0, 0.28, Math.min(0.35, Math.max(-0.68, worldPositions.joints.pelvis[2]))]}
            material={mats.padLeather}
          >
            <boxGeometry args={[0.28, 0.035, 0.22]} />
          </mesh>
          {/* Angled Foot Stretchers */}
          <mesh position={[0, 0.22, 0.52]} rotation={[-0.55, 0, 0]} material={mats.plateIron}>
            <boxGeometry args={[0.34, 0.28, 0.03]} />
          </mesh>
          {/* Front Air Flywheel Drum */}
          <mesh position={[0, 0.52, 0.82]} rotation={[0, 0, Math.PI / 2]} material={mats.steelFrame}>
            <cylinderGeometry args={[0.22, 0.22, 0.14, 24]} />
          </mesh>
          {/* Live Drive Chain + Erg Handle */}
          {WorldSegmentCylinder({
            from: [0, 0.54, 0.64],
            to: worldPositions.handMidpoint,
            radius: 0.0045,
            material: mats.cableWire,
          })}
          {WorldSegmentCylinder({
            from: worldPositions.handGripR,
            to: worldPositions.handGripL,
            radius: 0.014,
            material: mats.padLeather,
          })}
        </group>
      ) : null}

      {/* ==================== 19. STAIRMASTER / STEPMILL ==================== */}
      {apparatus === 'stair_climber' ? (
        <group>
          <mesh position={[0, 0.42, 0.12]} rotation={[-0.58, 0, 0]} material={mats.steelFrame}>
            <boxGeometry args={[0.68, 0.92, 0.42]} />
          </mesh>
          {[0, 1, 2, 3].map((step) => (
            <mesh
              key={`stair-${step}`}
              position={[0, 0.12 + step * 0.19, -0.22 + step * 0.21]}
              material={mats.plateIron}
            >
              <boxGeometry args={[0.56, 0.05, 0.22]} />
            </mesh>
          ))}
          {[-0.34, 0.34].map((sx) => (
            <mesh key={`sc-rail-${sx}`} position={[sx, 0.95, 0.18]} rotation={[-0.45, 0, 0]} material={mats.chrome}>
              <cylinderGeometry args={[0.02, 0.02, 1.35, 12]} />
            </mesh>
          ))}
          <mesh position={[0, 1.46, 0.52]} rotation={[-0.42, 0, 0]} material={mats.accentGlow}>
            <boxGeometry args={[0.48, 0.24, 0.04]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== 20. ELLIPTICAL CROSS-TRAINER & ASSAULT AIR BIKE ==================== */}
      {apparatus === 'elliptical_trainer' || apparatus === 'air_bike' ? (
        <group>
          <mesh position={[0, 0.03, 0.05]} material={mats.steelFrame}>
            <boxGeometry args={[0.58, 0.05, 1.48]} />
          </mesh>
          {/* Front Resistance Fan / Flywheel */}
          <mesh position={[0, 0.48, 0.56]} rotation={[0, 0, Math.PI / 2]} material={mats.steelFrame}>
            <cylinderGeometry args={[0.28, 0.28, 0.12, 24]} />
          </mesh>
          {apparatus === 'air_bike' ? (
            <mesh position={[0, 0.78, -0.22]} material={mats.padLeather}>
              <boxGeometry args={[0.24, 0.06, 0.26]} />
            </mesh>
          ) : null}
          {/* Dual Reciprocating Upper-Body Arms Tracking Athlete Hands */}
          {WorldSegmentCylinder({
            from: [0.22, 0.42, 0.42],
            to: worldPositions.handGripL,
            radius: 0.016,
            material: mats.chrome,
          })}
          {WorldSegmentCylinder({
            from: [-0.22, 0.42, 0.42],
            to: worldPositions.handGripR,
            radius: 0.016,
            material: mats.chrome,
          })}
        </group>
      ) : null}

      {/* ==================== 21. STANDING BELT / VIBRATION FIT MASSAGER ==================== */}
      {apparatus === 'fit_massager_belt' ? (
        <group>
          {(() => {
            const target = equipment.massagerBeltTarget ?? 'waist';
            const intensity = equipment.massagerIntensity ?? 'Medium';
            const beltY =
              target === 'waist'
                ? worldPositions.joints.lumbarSpine[1] + 0.04
                : target === 'lower_back'
                  ? worldPositions.joints.pelvis[1] + 0.06
                  : target === 'thighs'
                    ? (worldPositions.joints.hipL[1] + worldPositions.joints.kneeL[1]) * 0.5
                    : (worldPositions.joints.kneeL[1] + worldPositions.joints.ankleL[1]) * 0.52;
            const bodyZ = worldPositions.joints.pelvis[2];

            return (
              <>
                {/* Tempered Anti-Slip Standing Base Platform */}
                <mesh position={[0, 0.035, 0.18]} material={mats.steelFrame}>
                  <cylinderGeometry args={[0.38, 0.42, 0.07, 28]} />
                </mesh>
                {/* Vertical Chrome Support Column */}
                <mesh position={[0, 0.56, 0.56]} material={mats.chrome}>
                  <cylinderGeometry args={[0.032, 0.038, 1.06, 16]} />
                </mesh>
                {/* Motor Head Housing & Speed Console */}
                <mesh position={[0, Math.max(0.42, beltY), 0.56]} material={mats.padLeather}>
                  <boxGeometry args={[0.34, 0.16, 0.22]} />
                </mesh>
                <mesh position={[0, Math.max(0.42, beltY) + 0.09, 0.54]} rotation={[-0.5, 0, 0]} material={mats.accentGlow}>
                  <boxGeometry args={[0.18, 0.08, 0.02]} />
                </mesh>
                <AnimatedFitMassagerBelt
                  beltY={beltY}
                  bodyTargetZ={bodyZ}
                  intensity={intensity}
                  beltMat={mats.beltStrap}
                  chromeMat={mats.chrome}
                />
              </>
            );
          })()}
        </group>
      ) : null}

      {/* ==================== 22. HIGH-DENSITY FOAM ROLLER ON MAT ==================== */}
      {apparatus === 'foam_roller_mat' ? (
        <group>
          {(() => {
            const target = equipment.foamRollerTarget ?? 'thoracic';
            const rollerZ =
              target === 'thoracic' || target === 'lats'
                ? worldPositions.joints.thoracicSpine[2]
                : target === 'calves'
                  ? (worldPositions.joints.kneeL[2] + worldPositions.joints.ankleL[2]) * 0.5
                  : (worldPositions.joints.hipL[2] + worldPositions.joints.kneeL[2]) * 0.5;
            return (
              <mesh position={[0, 0.075, rollerZ]} rotation={[0, 0, Math.PI / 2]} material={mats.beltStrap}>
                <cylinderGeometry args={[0.075, 0.075, 0.46, 24]} />
              </mesh>
            );
          })()}
        </group>
      ) : null}

      {/* ==================== FREE WEIGHTS: OLYMPIC BARBELL / EZ-CURL BAR ==================== */}
      {barbellTransform ? (
        <group position={barbellTransform.position} rotation={barbellTransform.rotation}>
          <mesh material={mats.chrome}>
            <cylinderGeometry
              args={[0.014, 0.014, implement === 'ez_curl_bar' ? 1.24 : 1.96, 14]}
            />
          </mesh>
          {[-1, 1].map((end) => {
            const sleeveOffset = implement === 'ez_curl_bar' ? 0.44 : 0.68;
            const plateRadius = implement === 'ez_curl_bar' ? 0.135 : 0.205;
            return (
              <group key={`bar-end-${end}`}>
                <mesh position={[0, end * sleeveOffset, 0]} material={mats.chrome}>
                  <cylinderGeometry args={[0.026, 0.026, 0.03, 14]} />
                </mesh>
                <mesh position={[0, end * (sleeveOffset + 0.05), 0]} material={mats.plateIron}>
                  <cylinderGeometry args={[plateRadius, plateRadius, 0.042, 24]} />
                </mesh>
                <mesh position={[0, end * (sleeveOffset + 0.095), 0]} material={mats.plateIron}>
                  <cylinderGeometry args={[plateRadius * 0.8, plateRadius * 0.8, 0.034, 24]} />
                </mesh>
              </group>
            );
          })}
        </group>
      ) : null}

      {/* ==================== FREE WEIGHTS: PAIR OF DUMBBELLS / SINGLE DUMBBELL ==================== */}
      {implement === 'dumbbells' || implement === 'dumbbell_single_right' ? (
        <>
          {(implement === 'dumbbell_single_right'
            ? [worldPositions.handGripR]
            : [worldPositions.handGripL, worldPositions.handGripR]
          ).map((grip, idx) => (
            <group key={`db-${idx}`} position={grip}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
                <cylinderGeometry args={[0.013, 0.013, 0.14, 10]} />
              </mesh>
              <mesh position={[0.075, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.plateIron}>
                <cylinderGeometry args={[0.068, 0.068, 0.042, 8]} />
              </mesh>
              <mesh position={[-0.075, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.plateIron}>
                <cylinderGeometry args={[0.068, 0.068, 0.042, 8]} />
              </mesh>
            </group>
          ))}
        </>
      ) : null}

      {/* ==================== FREE WEIGHTS: SHARED TWO-HAND DUMBBELL ==================== */}
      {implement === 'dumbbell_goblet_overhead' ? (
        <group position={worldPositions.handMidpoint}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[0.015, 0.015, 0.20, 12]} />
          </mesh>
          <mesh position={[0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.plateIron}>
            <cylinderGeometry args={[0.088, 0.088, 0.055, 10]} />
          </mesh>
          <mesh position={[-0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.plateIron}>
            <cylinderGeometry args={[0.088, 0.088, 0.055, 10]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== KETTLEBELL ==================== */}
      {implement === 'kettlebell' ? (
        <group position={worldPositions.handMidpoint}>
          <mesh position={[0, -0.09, 0]} material={mats.plateIron}>
            <sphereGeometry args={[0.095, 18, 16]} />
          </mesh>
          <mesh position={[0, 0.0, 0]} material={mats.chrome}>
            <torusGeometry args={[0.055, 0.012, 10, 20]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== AB WHEEL ROLLOUT ==================== */}
      {implement === 'ab_wheel' ? (
        <group position={worldPositions.handMidpoint}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.chrome}>
            <cylinderGeometry args={[0.013, 0.013, 0.30, 12]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.plateIron}>
            <cylinderGeometry args={[0.095, 0.095, 0.045, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.accentGlow}>
            <cylinderGeometry args={[0.06, 0.06, 0.048, 18]} />
          </mesh>
        </group>
      ) : null}

      {/* ==================== PERCUSSION MASSAGE GUN ==================== */}
      {implement === 'massage_gun' ? (
        <group position={worldPositions.handGripR}>
          <mesh position={[0, 0.02, 0]} material={mats.padLeather}>
            <cylinderGeometry args={[0.022, 0.022, 0.13, 12]} />
          </mesh>
          <mesh position={[0, 0.075, -0.045]} rotation={[Math.PI / 2, 0, 0]} material={mats.steelFrame}>
            <cylinderGeometry args={[0.028, 0.028, 0.14, 14]} />
          </mesh>
          <mesh position={[0, 0.075, -0.135]} material={mats.accentGlow}>
            <sphereGeometry args={[0.024, 14, 14]} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
