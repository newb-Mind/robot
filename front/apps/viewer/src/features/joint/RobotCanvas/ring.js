import * as THREE from "three";

export function getRing() {
    const ringGeo = new THREE.RingGeometry(1.1, 1.2, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x4b5563, side: THREE.DoubleSide, });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    return ring
}