import { HemisphereLight, DirectionalLight, AmbientLight } from "three";

function createLights() {
  // Low baseline ambient to keep dark corners visible without washing out whites
  const ambientLight = new AmbientLight(0xffffff, 0.6);

  // Soft sky/ground bounce for natural ambient depth
  const fillLight1 = new HemisphereLight(0xffffff, 0x444444, 0.7);

  // Key light with moderate power for highlights and surface definition
  const directionalLight = new DirectionalLight(0xffffff, 1.2);
  directionalLight.position.set(15, 25, 10);
  directionalLight.castShadow = false;

  return { ambientLight, fillLight1, directionalLight };
}

export { createLights };
