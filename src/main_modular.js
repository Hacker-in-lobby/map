import * as THREE from "three";

// Components
import { createScene } from "./components/scene.js";
import { createCamera, gunMixer } from "./components/camera.js";
import { createLights } from "./components/lights.js";
import { loadWorld } from "./components/world.js";
import { addBgMusic } from "./components/music.js";

// Systems
import { createRenderer } from "./systems/renderer.js";
import { createStats } from "./systems/stats.js";
import { Resizer } from "./systems/resizer.js";

// Physics & Controls
import { createPhysics, STEPS_PER_FRAME } from "./systems/physics.js";
import { setupControls } from "./systems/controls.js";

const clock = new THREE.Clock();
const scene = createScene();
const { camera, animations } = createCamera(scene);
const { ambientLight, fillLight1, directionalLight } = createLights();
scene.add(ambientLight, fillLight1, directionalLight);

window.scene = scene;
window.camera = camera;

const container = document.getElementById("container");
const renderer = createRenderer(animate);
container.appendChild(renderer.domElement);
const stats = createStats();
container.appendChild(stats.domElement);

const {
  playerCollider,
  playerVelocity,
  playerDirection,
  updatePlayer,
  updateSpheres,
  throwBall,
  worldOctree,
} = createPhysics(scene, animations);

const applyControls = setupControls(
  camera,
  playerVelocity,
  throwBall,
  playerDirection
);

loadWorld(scene, worldOctree);
addBgMusic();

function animate() {
  const deltaTime = Math.min(0.05, clock.getDelta()) / STEPS_PER_FRAME;

  for (let i = 0; i < STEPS_PER_FRAME; i++) {
    applyControls(deltaTime, playerCollider.onFloor, camera);
    updatePlayer(deltaTime, worldOctree, camera);
    updateSpheres(deltaTime, worldOctree);
  }

  if (gunMixer) gunMixer.update(deltaTime);

  renderer.render(scene, camera);
  stats.update();
}

Resizer(camera, renderer);