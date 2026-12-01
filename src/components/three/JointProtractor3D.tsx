import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { ComputedProtractorOverlay } from '@/utils/biomechanicsEngine';

export function JointProtractor3D({
  protractor,
}: {
  protractor: ComputedProtractorOverlay;
}): React.JSX.Element | null {
  const matArc = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#06B6D4'),
        transparent: true,
        opacity: 0.92,
        depthTest: false,
      }),
    [],
  );

  const matRay = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#38BDF8'),
        transparent: true,
        opacity: 0.72,
        depthTest: false,
      }),
    [],
  );

  const geometries = useMemo(() => {
    const pts = protractor.arcPoints.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    let arcGeo: THREE.TubeGeometry | null = null;
    if (pts.length >= 2 && pts[0]!.distanceTo(pts[pts.length - 1]!) > 0.008) {
      const curve = new THREE.CatmullRomCurve3(pts);
      arcGeo = new THREE.TubeGeometry(curve, 20, 0.0045, 6, false);
    }

    const buildRay = (end: [number, number, number]): THREE.TubeGeometry | null => {
      const a = new THREE.Vector3(...protractor.vertex);
      const b = new THREE.Vector3(...end);
      if (a.distanceTo(b) < 0.01) return null;
      return new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 2, 0.0032, 6, false);
    };

    return {
      arcGeo,
      rayAGeo: buildRay(protractor.rayAEnd),
      rayBGeo: buildRay(protractor.rayBEnd),
    };
  }, [protractor]);

  return (
    <group renderOrder={12}>
      <mesh position={protractor.vertex} material={matArc} renderOrder={12}>
        <sphereGeometry args={[0.014, 12, 12]} />
      </mesh>
      {geometries.rayAGeo ? (
        <mesh geometry={geometries.rayAGeo} material={matRay} renderOrder={12} />
      ) : null}
      {geometries.rayBGeo ? (
        <mesh geometry={geometries.rayBGeo} material={matRay} renderOrder={12} />
      ) : null}
      {geometries.arcGeo ? (
        <mesh geometry={geometries.arcGeo} material={matArc} renderOrder={12} />
      ) : null}
    </group>
  );
}
