
const canvas = document.getElementById("gameCanvas");
const engine = new BABYLON.Engine(canvas, true);

let scene;
let camera;
let keys = {};
let joystickInput = { x: 0, y: 0 };
let lookInput = 0;
let moveSpeed = 0.09;

const message = document.getElementById("message");

function showMessage(text) {
  message.textContent = text;
  message.style.opacity = "1";

  clearTimeout(window.messageTimer);
  window.messageTimer = setTimeout(() => {
    message.style.opacity = "0";
  }, 3000);
}

function createMaterial(name, color, emissive = "#000000") {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = BABYLON.Color3.FromHexString(color);
  mat.emissiveColor = BABYLON.Color3.FromHexString(emissive);
  return mat;
}

function makeBox(name, x, y, z, width, height, depth, material) {
  const box = BABYLON.MeshBuilder.CreateBox(name, {
    width,
    height,
    depth
  }, scene);

  box.position.set(x, y, z);
  box.material = material;

  return box;
}

function createRoom() {
  const floorMat = createMaterial("floor", "#353443");
  const wallMat = createMaterial("walls", "#77758b");
  const darkMat = createMaterial("furniture", "#24243b");
  const glowMat = createMaterial("glow", "#7f5cff", "#5630ff");
  const glassMat = createMaterial("glass", "#273f59", "#10223a");

  // Floor
  makeBox("floor", 0, -0.15, 0, 12, 0.3, 12, floorMat);

  // Ceiling
  makeBox("ceiling", 0, 3.5, 0, 12, 0.2, 12, wallMat);

  // Walls
  makeBox("backWall", 0, 1.7, 6, 12, 3.4, 0.2, wallMat);
  makeBox("leftWall", -6, 1.7, 0, 0.2, 3.4, 12, wallMat);
  makeBox("rightWall", 6, 1.7, 0, 0.2, 3.4, 12, wallMat);

  // Front wall sections with doorway opening
  makeBox("frontLeft", -4.3, 1.7, -6, 3.4, 3.4, 0.2, wallMat);
  makeBox("frontRight", 4.3, 1.7, -6, 3.4, 3.4, 0.2, wallMat);
  makeBox("frontTop", 0, 3, -6, 5.2, 0.8, 0.2, wallMat);

  // Window
  const window = makeBox(
    "cityWindow", 0, 2, 5.82, 4, 2.4, 0.05, glassMat
  );
  window.metadata = {
    description: "Veyra City stretches beyond your apartment window."
  };

  // Sofa
  makeBox("sofaBase", -2, 0.45, 1, 3, 0.6, 1.2, darkMat);
  makeBox("sofaBack", -2, 1, 1.5, 3, 1, 0.3, darkMat);

  // Coffee table
  makeBox("tableTop", -2, 0.8, -1, 2, 0.12, 1, floorMat);
  makeBox("tableLeg1", -2.8, 0.4, -1.3, 0.12, 0.8, 0.12, darkMat);
  makeBox("tableLeg2", -1.2, 0.4, -1.3, 0.12, 0.8, 0.12, darkMat);

  // Computer desk
  makeBox("desk", 3.5, 0.9, 2, 2, 0.15, 1, darkMat);
  makeBox("monitor", 3.5, 1.7, 2.35, 1.2, 0.8, 0.12, glowMat);

  // Bookshelf
  makeBox("bookshelf", -4.7, 1.3, 3, 1.5, 2.6, 0.5, darkMat);

  // Mysterious glowing device
  const device = BABYLON.MeshBuilder.CreateSphere(
    "mysteriousDevice",
    { diameter: 0.65 },
    scene
  );

  device.position.set(1.2, 1.2, 0);
  device.material = glowMat;
  device.metadata = {
    description: "An unfamiliar device pulses with violet light. Its origin is unknown."
  };

  // Door
  const door = makeBox(
    "apartmentDoor", 0, 1.3, -5.82, 1.2, 2.6, 0.12, darkMat
  );

  door.metadata = {
    description: "APARTMENT 07. The corridor beyond is not available yet."
  };

  // Ceiling light
  const light = new BABYLON.PointLight(
    "roomLight",
    new BABYLON.Vector3(0, 3, 0),
    scene
  );
  light.intensity = 1.1;
  light.diffuse = BABYLON.Color3.FromHexString("#b9a6ff");
}

function createGame() {
  scene = new BABYLON.Scene(engine);
  scene.clearColor = BABYLON.Color4.FromHexString("#080b18ff");

  camera = new BABYLON.UniversalCamera(
    "playerCamera",
    new BABYLON.Vector3(0, 1.7, -3),
    scene
  );

  camera.minZ = 0.1;
  camera.speed = 0.12;
  camera.angularSensibility = 3500;
  camera.attachControl(canvas, true);

  scene.collisionsEnabled = true;
  camera.checkCollisions = true;
  camera.applyGravity = true;
  camera.ellipsoid = new BABYLON.Vector3(0.35, 0.8, 0.35);

  scene.gravity = new BABYLON.Vector3(0, -0.3, 0);

  createRoom();

  // Lighting
  const ambient = new BABYLON.HemisphericLight(
    "ambient",
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  ambient.intensity = 0.7;

  // Room boundaries
  scene.meshes.forEach(mesh => {
    if (
      ["floor", "backWall", "leftWall", "rightWall",
       "frontLeft", "frontRight", "frontTop",
       "bookshelf", "sofaBase", "sofaBack",
       "desk", "apartmentDoor"].includes(mesh.name)
    ) {
      mesh.checkCollisions = true;
    }
  });

  // Interactions
  scene.onPointerObservable.add(pointerInfo => {
    if (pointerInfo.type !== BABYLON.PointerEventTypes.POINTERPICK) return;

    const picked = pointerInfo.pickInfo?.pickedMesh;

    if (picked?.metadata?.description) {
      showMessage(picked.metadata.description);
    }
  });

  showMessage("Welcome to AUXUS. Explore Apartment 07.");
  return scene;
}

// Keyboard controls
window.addEventListener("keydown", event => {
  keys[event.key.toLowerCase()] = true;

  if (event.key.toLowerCase() === "e") {
    interact();
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

function interact() {
  const ray = camera.getForwardRay(3);
  const hit = scene.pickWithRay(ray);

  if (hit.hit && hit.pickedMesh?.metadata?.description) {
    showMessage(hit.pickedMesh.metadata.description);
  } else {
    showMessage("Nothing nearby to interact with.");
  }
}

document.getElementById("interact").addEventListener("click", interact);

// Mobile joystick
const joystick = document.getElementById("joystick");
const knob = document.getElementById("joystick-knob");

let joystickPointer = null;

joystick.addEventListener("pointerdown", event => {
  joystickPointer = event.pointerId;
  joystick.setPointerCapture(event.pointerId);
});

joystick.addEventListener("pointermove", event => {
  if (event.pointerId !== joystickPointer) return;

  const rect = joystick.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const max = 35;
  const distance = Math.hypot(dx, dy);

  if (distance > max) {
    dx = dx / distance * max;
    dy = dy / distance * max;
  }

  joystickInput.x = dx / max;
  joystickInput.y = dy / max;

  knob.style.transform = `translate(${dx}px, ${dy}px)`;
});

function resetJoystick() {
  joystickPointer = null;
  joystickInput = { x: 0, y: 0 };
  knob.style.transform = "translate(0, 0)";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// Mobile camera rotation
document.getElementById("look-left").addEventListener("click", () => {
  lookInput = -0.045;
});

document.getElementById("look-right").addEventListener("click", () => {
  lookInput = 0.045;
});

// Game loop
scene = createGame();

engine.runRenderLoop(() => {
  if (!scene || !camera) return;

  let forward = 0;
  let sideways = 0;

  if (keys["w"] || keys["arrowup"]) forward += 1;
  if (keys["s"] || keys["arrowdown"]) forward -= 1;
  if (keys["a"] || keys["arrowleft"]) sideways -= 1;
  if (keys["d"] || keys["arrowright"]) sideways += 1;

  forward += -joystickInput.y;
  sideways += joystickInput.x;

  camera.cameraDirection.x +=
    (sideways * moveSpeed) * Math.cos(camera.rotation.y);

  camera.cameraDirection.z +=
    (forward * moveSpeed) * Math.sin(camera.rotation.y);

  if (lookInput !== 0) {
    camera.rotation.y += lookInput;
    lookInput = 0;
  }

  scene.render();
});

window.addEventListener("resize", () => engine.resize());
