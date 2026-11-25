import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { AbsoluteFill, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Rig } from "./Mini3D";

// A studio render of the generated STEP model (binary STL export), for the LinkedIn post image.
const Model: React.FC<{ geo: THREE.BufferGeometry; wire: boolean }> = ({ geo, wire }) => {
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 20), [geo]);
  if (wire) return <group>
    <mesh geometry={geo} renderOrder={0}><meshBasicMaterial color="#06121a" transparent opacity={0.6} /></mesh>
    <mesh geometry={geo} renderOrder={1}><meshBasicMaterial color="#7fdcee" wireframe transparent opacity={0.6} depthWrite={false} /></mesh>
    <lineSegments geometry={edges} renderOrder={2}><lineBasicMaterial color="#c6f4ff" transparent opacity={1} /></lineSegments>
  </group>;
  return <group>
    <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial color="#49c9d6" metalness={0.1} roughness={0.42} /></mesh>
    <lineSegments geometry={edges}><lineBasicMaterial color="#eaffff" transparent opacity={0.55} /></lineSegments>
  </group>;
};

export const CadRender: React.FC<{ wire?: boolean; yaw?: number; pitch?: number; zoom?: number; fov?: number; look?: [number, number, number] }> = ({ wire = false, yaw = 3.76, pitch = 0.3, zoom = 1, fov = 32, look = [0, -0.1, 0] }) => {
  const { width, height } = useVideoConfig();
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  const [info, setInfo] = useState("loading");
  const [handle] = useState(() => delayRender("stl"));
  useEffect(() => {
    new STLLoader().load(staticFile("cad/type06.stl"), (g) => { console.log("STL loaded", g.attributes.position.count);
      g.computeBoundingBox(); const bb = g.boundingBox!; const c = new THREE.Vector3(); bb.getCenter(c); g.translate(-c.x, -c.y, -c.z);
      const size = new THREE.Vector3(); bb.getSize(size);
      // put the thinnest axis on Z (towards the camera) and the longest on X
      const dims = [size.x, size.y, size.z]; const thin = dims.indexOf(Math.min(...dims)); const long = dims.indexOf(Math.max(...dims));
      if (thin === 1) g.rotateX(-Math.PI / 2); else if (thin === 0) g.rotateY(Math.PI / 2);
      g.computeBoundingBox(); const s2 = new THREE.Vector3(); g.boundingBox!.getSize(s2);
      if (s2.y > s2.x) g.rotateZ(Math.PI / 2);
      g.computeBoundingBox(); const s3 = new THREE.Vector3(); g.boundingBox!.getSize(s3);
      const k = 4.2 / Math.max(s3.x, s3.y); g.scale(k, k, k); g.computeVertexNormals();
      void long; setInfo(`tris ${g.attributes.position.count / 3} size ${s3.x.toFixed(2)} ${s3.y.toFixed(2)} ${s3.z.toFixed(2)}`); setGeo(g); continueRender(handle);
    }, undefined, (e) => { setInfo("error " + String(e)); continueRender(handle); });
  }, [handle]);
  const r = 7.2 / zoom; const cam: [number, number, number] = [look[0] + Math.sin(yaw) * Math.cos(pitch) * r, look[1] + Math.sin(pitch) * r, look[2] + Math.cos(yaw) * Math.cos(pitch) * r];
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #0c1a27 0%, #070d16 70%)" }}>
    {geo && <ThreeCanvas width={width} height={height} camera={{ position: cam, fov, near: 0.1, far: 100 }} gl={{ antialias: true }}>
      <Rig cam={cam} look={look} fov={fov} />
      <hemisphereLight args={["#9fe8ff", "#0a1420", 0.9]} />
      <directionalLight position={[-4, 6, -6]} intensity={2.6} color="#ffffff" />
      <directionalLight position={[6, 2, 3]} intensity={1.2} color="#ffb060" />
      <pointLight position={[0, -2, -5]} intensity={8} color="#35c3c0" />
      {geo && <Model geo={geo} wire={wire} />}
      <gridHelper args={[16, 32, "#1f4a55", "#143039"]} position={[0, -1.55, 0]} />
    </ThreeCanvas>}
  </AbsoluteFill>;
};
