import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as THREE from "three";
import GUI from "lil-gui";

function loadWorld(scene, worldOctree) {
  const loader = new GLTFLoader().setPath("./public/models/");

  loader.load("collision-world.glb", (gltf) => {
    scene.add(gltf.scene);
    worldOctree.fromGraphNode(gltf.scene);

    gltf.scene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = false;
        child.receiveShadow = false;

        // Prevent metalness from absorbing all ambient light
        if (child.material.metalness !== undefined) {
          child.material.metalness = 0.0;
        }
        if (child.material.roughness !== undefined) {
          child.material.roughness = 0.8;
        }

        // Render both sides of wall geometry
        child.material.side = THREE.DoubleSide;

        if (child.material.map) {
          child.material.map.anisotropy = 4;
          child.material.map.colorSpace = THREE.SRGBColorSpace;
        }

        child.material.needsUpdate = true;
      }
    });

    const gui = new GUI({ width: 200 });
    gui.add({ debug: false }, "debug").onChange((value) => {
      console.log("Debug Mode:", value);
    });
  });
}

export { loadWorld };
