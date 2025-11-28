import * as THREE from "three";
import { OrbitControls } from "three-stdlib";

function getScene() {
    /** Scene */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020617");
    return scene;
}

function getCamera(width, height) {
    /** Camera */
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(2.5, 2.2, 2.6);
    return camera;
}


function getRenderer(width, height) {
    /** Renderer */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    return renderer;
}


function getControls(camera, renderer) {
    /** Controls */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.8, 0);
    controls.enableDamping = true;
    return controls;
}


export function createThreeContext({
    container,
    width,
    height
}) {
    const scene = getScene();
    const camera = getCamera(width, height);
    const renderer = getRenderer(width, height);
    container.appendChild(renderer.domElement);

    const controls = getControls(camera, renderer);

    /** Light */
    scene.add(new THREE.HemisphereLight(0xffffff, 0x000000, 0.9));

    return { scene, camera, renderer, controls };
}




