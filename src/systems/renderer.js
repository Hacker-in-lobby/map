import { WebGLRenderer, ACESFilmicToneMapping, SRGBColorSpace } from "three";

function createRenderer(animate) {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setAnimationLoop(animate);

  renderer.shadowMap.enabled = false;
  
  // Tone mapping compresses extreme highlights (prevents blown-out white patches)
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85; // Lowered from 1.2 to retain highlight details

  renderer.outputColorSpace = SRGBColorSpace;

  return renderer;
}

export { createRenderer };
