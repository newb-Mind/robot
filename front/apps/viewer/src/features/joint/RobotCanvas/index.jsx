import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

import URDFLoader from "urdf-loader";
import { GLTFLoader } from "three-stdlib";
import { JOINT_NAMES } from "../commons/joints";
import { getRing } from "./ring";
import { createThreeContext } from "./basic";




export default function RobotCanvas({ joints }) {
    const containerRef = useRef(null);
    const robotRef = useRef(null);
    // const mountedRef = useRef(false);
    const [robotLoaded, setRobotLoaded] = useState(false);


    useEffect(() => {
        // if (mountedRef.current) return;
        // mountedRef.current = true;

        if (!containerRef.current) return;
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;

        const { scene, camera, renderer, controls } = createThreeContext({ container: containerRef.current, width, height })

        scene.add(getRing());


        /** Group (Z-up → Y-up) */
        const robotGroup = new THREE.Group();
        robotGroup.rotation.x = -Math.PI / 2;
        scene.add(robotGroup);

        /** -------------------- URDF Loader -------------------- */
        const loader = new URDFLoader();

        /** ⭐ GLB 로더 오버라이드 */
        loader.loadMeshCb = function (path, manager, onComplete) {
            const gltfLoader = new GLTFLoader(manager);
            gltfLoader.load(
                path,
                (gltf) => {
                    const wrapper = new THREE.Group();
                    wrapper.add(gltf.scene);

                    gltf.scene.traverse((obj) => {
                        obj.matrixAutoUpdate = true;
                    });

                    onComplete(wrapper);
                },
                undefined,
                (err) => {
                    console.error("GLB mesh load error:", err);
                    onComplete(null, err);
                }
            );
        };

        /** 로봇 로딩 */
        loader.load("/urdf/rb5_850e.urdf", (robot) => {
            robotRef.current = robot;

            Object.values(robot.joints).forEach(j => (j.ignoreLimits = true));

            robot.traverse((obj) => {
                obj.castShadow = true;
                obj.receiveShadow = true;
            });

            robotGroup.add(robot);

            const axex_joint = [robot, robot.joints[JOINT_NAMES[0]], robot.joints[JOINT_NAMES[JOINT_NAMES.length - 1]]];
            axex_joint.forEach((joint, idx) => {
                if (!joint) return;

                const axes = new THREE.AxesHelper(0.15);   // 크기 조절 가능
                axes.renderOrder = 99999;                  // 겹침 방지
                axes.material.depthTest = false;           // 항상 보이게
                joint.add(axes);                            // 조인트 위치에 축 추가
            });


            const vals = {};
            JOINT_NAMES.forEach((name, idx) => {
                vals[name] = (joints[idx] * Math.PI) / 180;
            });
            robot.setJointValues(vals);

            setRobotLoaded(true);
        });


        const renderLoop = () => {
            requestAnimationFrame(renderLoop);
            controls.update();
            renderer.render(scene, camera);
        };
        renderLoop();

        const handleResize = (e) => {

            if (!containerRef.current) return;
            const w = containerRef.current.clientWidth;
            const h = containerRef.current.clientHeight;

            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);

        };

        window.addEventListener('resize', handleResize);


        return () => {
            window.removeEventListener('resize', handleResize);

            if (containerRef.current && renderer.domElement) {
                containerRef.current.removeChild(renderer.domElement);
            }
            renderer.dispose();
        };
    }, []);


    useEffect(() => {
        if (!robotLoaded) return;

        const robot = robotRef.current;
        if (!robot) return;

        const rad = {};
        JOINT_NAMES.forEach((name, idx) => {
            rad[name] = (joints[idx] * Math.PI) / 180;
        });

        robot.setJointValues(rad);
    }, [joints, robotLoaded]);

    return <div ref={containerRef} className="w-full h-full" />;
}
