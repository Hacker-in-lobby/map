import * as THREE from "three";

function setupControls(camera, playerVelocity, throwBall, playerDirection) {
  const keyStates = {};
  let mobileJumpPressed = false;

  // --- Create Mobile UI Overlay ---
  const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  // Joystick Base
  const joystickBase = document.createElement("div");
  joystickBase.id = "joystick-base";

  // Joystick Thumb Stick
  const joystickThumb = document.createElement("div");
  joystickThumb.id = "joystick-thumb";
  joystickBase.appendChild(joystickThumb);

  // Action Buttons Container
  const buttonContainer = document.createElement("div");
  buttonContainer.id = "mobile-btn-container";
  buttonContainer.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    display: flex;
    gap: 15px;
    z-index: 999;
    user-select: none;
    -webkit-user-select: none;
  `;

  // Jump Button
  const jumpButton = document.createElement("button");
  jumpButton.id = "jump-btn";
  jumpButton.innerText = "JUMP";
  jumpButton.style.cssText = `
    width: 65px;
    height: 65px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.25);
    border: 2px solid rgba(255, 255, 255, 0.6);
    color: white;
    font-weight: bold;
    font-size: 14px;
    touch-action: none;
  `;

  // Fire Button
  const fireButton = document.createElement("button");
  fireButton.id = "fire-btn";
  fireButton.innerText = "FIRE";
  fireButton.style.cssText = `
    width: 65px;
    height: 65px;
    border-radius: 50%;
    background: rgba(255, 60, 60, 0.4);
    border: 2px solid rgba(255, 100, 100, 0.8);
    color: white;
    font-weight: bold;
    font-size: 14px;
    touch-action: none;
  `;

  if (isTouchDevice) {
    document.body.appendChild(joystickBase);
    buttonContainer.appendChild(jumpButton);
    buttonContainer.appendChild(fireButton);
    document.body.appendChild(buttonContainer);
  }

  // --- Desktop Controls ---
  document.addEventListener("keydown", (event) => (keyStates[event.code] = true));
  document.addEventListener("keyup", (event) => (keyStates[event.code] = false));

  document.body.addEventListener("click", () => {
    if (!isTouchDevice) {
      document.body.requestPointerLock();
    }
  });

  document.body.addEventListener("mousedown", () => {
    if (document.pointerLockElement === document.body) {
      throwBall(camera, playerDirection);
    }
  });

  document.body.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === document.body) {
      camera.rotation.y -= event.movementX / 500;
      camera.rotation.x -= event.movementY / 500;
      camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x));
    }
  });

  // --- Mobile Touch State ---
  const touchState = {
    moveId: null,
    moveVector: { x: 0, y: 0 },
    lookId: null,
    lastLook: { x: 0, y: 0 }
  };

  const joystickRadius = 50;

  // Joystick Events
  joystickBase.addEventListener("touchstart", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const touch = e.changedTouches[0];
    touchState.moveId = touch.identifier;
    updateJoystick(touch);
  }, { passive: false });

  joystickBase.addEventListener("touchmove", (e) => {
    e.preventDefault();
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchState.moveId) {
        updateJoystick(touch);
      }
    }
  }, { passive: false });

  function resetJoystick(identifier) {
    if (identifier === touchState.moveId) {
      touchState.moveId = null;
      touchState.moveVector = { x: 0, y: 0 };
      joystickThumb.style.transform = `translate(-50%, -50%) translate(0px, 0px)`;
    }
  }

  joystickBase.addEventListener("touchend", (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      resetJoystick(e.changedTouches[i].identifier);
    }
  });

  joystickBase.addEventListener("touchcancel", (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      resetJoystick(e.changedTouches[i].identifier);
    }
  });

  function updateJoystick(touch) {
    const rect = joystickBase.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = touch.clientX - centerX;
    const dy = touch.clientY - centerY;
    const distance = Math.hypot(dx, dy);

    let moveX = dx;
    let moveY = dy;

    if (distance > joystickRadius) {
      moveX = (dx / distance) * joystickRadius;
      moveY = (dy / distance) * joystickRadius;
    }

    joystickThumb.style.transform = `translate(-50%, -50%) translate(${moveX}px, ${moveY}px)`;

    touchState.moveVector.x = moveX / joystickRadius;
    touchState.moveVector.y = moveY / joystickRadius;
  }

  // --- Button Touch Events ---
  jumpButton.addEventListener("touchstart", (e) => {
    e.preventDefault();
    e.stopPropagation();
    mobileJumpPressed = true;
  }, { passive: false });

  fireButton.addEventListener("touchstart", (e) => {
    e.preventDefault();
    e.stopPropagation();
    throwBall(camera, playerDirection);
  }, { passive: false });

  // Camera Look Touch
  window.addEventListener("touchstart", (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touchState.lookId === null && touch.clientX > window.innerWidth * 0.35) {
        touchState.lookId = touch.identifier;
        touchState.lastLook = { x: touch.clientX, y: touch.clientY };
      }
    }
  });

  window.addEventListener("touchmove", (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchState.lookId) {
        const dx = touch.clientX - touchState.lastLook.x;
        const dy = touch.clientY - touchState.lastLook.y;

        camera.rotation.y -= dx * 0.005;
        camera.rotation.x -= dy * 0.005;
        camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x));

        touchState.lastLook = { x: touch.clientX, y: touch.clientY };
      }
    }
  });

  const clearLook = (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchState.lookId) {
        touchState.lookId = null;
      }
    }
  };

  window.addEventListener("touchend", clearLook);
  window.addEventListener("touchcancel", clearLook);

  // --- Controls Update ---
  function applyControls(deltaTime, playerOnFloor, camera) {
    // Increased base speed from 25 to 55 for snappier movement
    const speedDelta = deltaTime * (playerOnFloor ? 55 : 18);

    camera.updateMatrixWorld();

    const forward = new THREE.Vector3();
    const side = new THREE.Vector3();

    if (camera.matrixWorld) {
      forward.setFromMatrixColumn(camera.matrixWorld, 0);
      forward.crossVectors(camera.up, forward).normalize();
      side.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    }

    // Keyboard Movement
    if (keyStates["KeyW"]) playerVelocity.add(forward.clone().multiplyScalar(speedDelta));
    if (keyStates["KeyS"]) playerVelocity.add(forward.clone().multiplyScalar(-speedDelta));
    if (keyStates["KeyA"]) playerVelocity.add(side.clone().multiplyScalar(-speedDelta));
    if (keyStates["KeyD"]) playerVelocity.add(side.clone().multiplyScalar(speedDelta));

    // Mobile Joystick Movement
    if (touchState.moveVector.y !== 0) {
      playerVelocity.add(forward.clone().multiplyScalar(-touchState.moveVector.y * speedDelta));
    }
    if (touchState.moveVector.x !== 0) {
      playerVelocity.add(side.clone().multiplyScalar(touchState.moveVector.x * speedDelta));
    }

    // Jump Execution (Space or Mobile Button)
    if (playerOnFloor && (keyStates["Space"] || mobileJumpPressed)) {
      playerVelocity.y = 16;
      mobileJumpPressed = false;
    }
  }

  return applyControls;
}

export { setupControls };
