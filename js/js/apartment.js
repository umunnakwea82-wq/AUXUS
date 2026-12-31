
const canvas = document.getElementById("gameCanvas");
const message = document.getElementById("message");

if (!canvas || !message || !window.BABYLON) {
  console.error("AUXUS: Canvas, message or Babylon.js is missing.");
  if (message) message.textContent = "Unable to load Apartment 07.";
  throw new Error("AUXUS setup incomplete.");
}

const B = BABYLON;

function report(text) {
  message.textContent = text;
  message.style.opacity = "1";
}

try {
  // ENGINE
  const engine = new B.Engine(canvas, true, {
    preserveDrawingBuffer: true,
    stencil: true,
    adaptToDeviceRatio: true
  });

  const scene = new B.Scene(engine);
  scene.clearColor = new B.Color4(0.48, 0.55, 0.72, 1);
  scene.collisionsEnabled = true;

  // CAMERA
  const camera = new B.UniversalCamera(
    "player",
    new B.Vector3(0, 1.65, -3.8),
    scene
  );

  camera.setTarget(new B.Vector3(0, 1.6, 4));
  camera.speed = 0.12;
  camera.angularSensibility = 2800;
  camera.minZ = 0.1;
  camera.inertia = 0.75;
  camera.checkCollisions = true;
  camera.applyGravity = false;
  camera.ellipsoid = new B.Vector3(0.35, 0.85, 0.35);
  camera.keysUp = [87, 38];
  camera.keysDown = [83, 40];
  camera.keysLeft = [65, 37];
  camera.keysRight = [68, 39];
  camera.attachControl(canvas, true);

  // LIGHTING
  const ambient = new B.HemisphericLight(
    "ambient",
    new B.Vector3(0, 1, 0),
    scene
  );
  ambient.intensity = 1.1;
  ambient.diffuse = new B.Color3(1, 0.94, 0.88);
  ambient.groundColor = new B.Color3(0.35, 0.32, 0.42);

  const sun = new B.DirectionalLight(
    "sun",
    new B.Vector3(-0.5, -1, 0.4),
    scene
  );
  sun.intensity = 0.75;

  const purple = new B.PointLight(
    "purple",
    new B.Vector3(0, 2.8, 0),
    scene
  );
  purple.diffuse = new B.Color3(0.65, 0.4, 1);
  purple.intensity = 0.6;
  purple.range = 15;

  const warm = new B.PointLight(
    "warm",
    new B.Vector3(-3, 2.5, 2),
    scene
  );
  warm.diffuse = new B.Color3(1, 0.7, 0.4);
  warm.intensity = 0.7;
  warm.range = 12;

  // MATERIALS
  function mat(name, color, emissive = null) {
    const m = new B.StandardMaterial(name, scene);
    m.diffuseColor = B.Color3.FromHexString(color);
    if (emissive) {
      m.emissiveColor = B.Color3.FromHexString(emissive);
    }
    return m;
  }

  const floorMat = mat("marble", "#aaa5b5");
  const wallMat = mat("creamWalls", "#e8dfeb");
  const ceilingMat = mat("ceiling", "#f7f3fa");
  const darkMat = mat("darkWood", "#514052");
  const sofaMat = mat("sofa", "#987ac0");
  const goldMat = mat("gold", "#c99d58");
  const glassMat = mat("glass", "#789fcb", "#263c65");
  const glowMat = mat("violetGlow", "#a783ff", "#8055ff");
  const whiteMat = mat("white", "#f5efff");
  const greenMat = mat("plant", "#388b65");
  const rugMat = mat("rug", "#c9b3db");
  const screenMat = mat("screen", "#18294d", "#426bff");

  // BUILDING HELPERS
  function box(name, x, y, z, w, h, d, material, collision = true) {
    const mesh = B.MeshBuilder.CreateBox(name, {
      width: w,
      height: h,
      depth: d
    }, scene);

    mesh.position.set(x, y, z);
    mesh.material = material;
    mesh.checkCollisions = collision;
    return mesh;
  }

  function sphere(name, x, y, z, diameter, material) {
    const mesh = B.MeshBuilder.CreateSphere(name, {
      diameter,
      segments: 24
    }, scene);

    mesh.position.set(x, y, z);
    mesh.material = material;
    return mesh;
  }

  function cylinder(name, x, y, z, height, diameter, material) {
    const mesh = B.MeshBuilder.CreateCylinder(name, {
      height,
      diameter,
      tessellation: 24
    }, scene);

    mesh.position.set(x, y, z);
    mesh.material = material;
    return mesh;
  }

  // APARTMENT SHELL
  box("floor", 0, -0.15, 0, 12, 0.3, 12, floorMat);
  box("ceiling", 0, 3.5, 0, 12, 0.2, 12, ceilingMat);

  box("backWall", 0, 1.7, 6, 12, 3.4, 0.2, wallMat);
  box("leftWall", -6, 1.7, 0, 0.2, 3.4, 12, wallMat);
  box("rightWall", 6, 1.7, 0, 0.2, 3.4, 12, wallMat);

  // FRONT WALL WITH DOOR OPENING
  box("frontLeft", -3.75, 1.7, -6, 4.5, 3.4, 0.2, wallMat);
  box("frontRight", 3.75, 1.7, -6, 4.5, 3.4, 0.2, wallMat);
  box("frontTop", 0, 3, -6, 3, 0.8, 0.2, wallMat);

  // WINDOWS AND CITY VIEW
  const windowFrame = mat("windowFrame", "#d8c5e8");

  box("windowLeft", -2.15, 2, 5.85, 0.12, 2.4, 0.15, goldMat);
  box("windowRight", 2.15, 2, 5.85, 0.12, 2.4, 0.15, goldMat);
  box("windowTop", 0, 3.2, 5.85, 4.4, 0.12, 0.15, windowFrame);
  box("windowBottom", 0, 0.8, 5.85, 4.4, 0.12, 0.15, windowFrame);
  box("windowGlass", 0, 2, 5.9, 4.2, 2.3, 0.04, glassMat, false);
  box("windowDivider", 0, 2, 5.8, 0.08, 2.3, 0.12, windowFrame);

  // DISTANT CITY BUILDINGS
  const cityMat = mat("cityBuildings", "#647da8");
  const cityGlow = mat("cityLights", "#ffcf91", "#ffbd70");

  for (let i = 0; i < 9; i++) {
    const height = 2 + (i % 4) * 1.1;
    const x = -5 + i * 1.25;

    box(
      "cityBuilding" + i,
      x,
      -0.1 + height / 2,
      10,
      0.8,
      height,
      0.5,
      cityMat,
      false
    );

    for (let j = 0; j < 2; j++) {
      box(
        "cityWindow" + i + "_" + j,
        x,
        0.5 + j * 0.7,
        9.72,
        0.12,
        0.18,
        0.04,
        cityGlow,
        false
      );
    }
  }

  // LIVING ROOM RUG
  box("livingRug", -2, 0.025, -0.2, 4.2, 0.04, 3.2, rugMat, false);

  // SOFA
  box("sofaBase", -2, 0.45, 1, 3, 0.6, 1.2, sofaMat);
  box("sofaBack", -2, 1, 1.5, 3, 1, 0.3, sofaMat);
  box("sofaArmL", -3.5, 0.75, 1, 0.3, 0.9, 1.2, sofaMat);
  box("sofaArmR", -0.5, 0.75, 1, 0.3, 0.9, 1.2, sofaMat);

  // SOFA CUSHIONS
  box("cushion1", -2.8, 0.8, 1.1, 0.65, 0.18, 0.65, whiteMat, false);
  box("cushion2", -1.9, 0.8, 1.1, 0.65, 0.18, 0.65, whiteMat, false);

  // COFFEE TABLE
  box("coffeeTable", -2, 0.8, -1, 2.2, 0.12, 1.2, goldMat);
  cylinder("tableLeg1", -2.8, 0.4, -1.4, 0.7, 0.12, darkMat);
  cylinder("tableLeg2", -1.2, 0.4, -1.4, 0.7, 0.12, darkMat);

  // BOOKSHELF
  box("bookshelf", -4.8, 1.3, 3, 1.3, 2.6, 0.55, darkMat);

  for (let i = 0; i < 4; i++) {
    box(
      "book" + i,
      -5.2 + i * 0.25,
      0.55 + (i % 2) * 0.9,
      2.7,
      0.18,
      0.7,
      0.35,
      i % 2 ? glowMat : whiteMat,
      false
    );
  }

  // WORKSTATION
  box("desk", 3.5, 0.9, 2, 2.2, 0.15, 1.2, darkMat);
  box("deskLeg1", 2.6, 0.45, 2, 0.12, 0.9, 0.12, goldMat);
  box("deskLeg2", 4.4, 0.45, 2, 0.12, 0.9, 0.12, goldMat);

  const computer = box(
    "computer",
    3.5, 1.65, 2.4,
    1.3, 0.85, 0.12,
    screenMat,
    false
  );

  computer.metadata = {
    description: "AUXUS TERMINAL: Welcome back, resident of Apartment 07."
  };

  box("computerStand", 3.5, 1.15, 2.4, 0.2, 0.25, 0.15, goldMat);
  box("keyboard", 3.5, 1.02, 1.95, 0.9, 0.05, 0.3, whiteMat, false);

  // DECORATIVE PLANTS
  function plant(x, z) {
    cylinder("plantPot", x, 0.35, z, 0.65, 0.55, darkMat);

    for (let i = 0; i < 5; i++) {
      const leaf = sphere(
        "leaf",
        x + Math.sin(i * 1.3) * 0.3,
        0.9 + (i % 2) * 0.25,
        z + Math.cos(i * 1.3) * 0.3,
        0.38,
        greenMat
      );
      leaf.scaling.y = 1.6;
    }
  }

  plant(4.8, 4.5);
  plant(-4.8, -3.8);

  // CEILING LIGHT
  cylinder("ceilingLight", 0, 3.25, 0, 0.12, 1.2, goldMat);
  const lamp = sphere("lampGlow", 0, 3.12, 0, 0.5, whiteMat);

  const lampLight = new B.PointLight(
    "lampLight",
    new B.Vector3(0, 2.9, 0),
    scene
  );
  lampLight.intensity = 0.9;
  lampLight.diffuse = new B.Color3(1, 0.8, 0.65);

  // MYSTERIOUS DEVICE
  const device = sphere("device", 1.2, 1.2, 0, 0.65, glowMat);

  device.metadata = {
    description: "UNKNOWN DEVICE: A violet energy source is active."
  };

  // DOOR
  const door = box("door", 0, 1.3, -5.85, 1.4, 2.6, 0.12, darkMat);
  door.metadata = {
    description: "Apartment 07 entrance. Tap INTERACT to open or close."
  };

  let doorOpen = false;

  // INTERACTION
  function interact() {
    const ray = camera.getForwardRay(4);
    const hit = scene.pickWithRay(ray);

    if (!hit.hit || !hit.pickedMesh) {
      report("Explore Apartment 07. Look towards an object to interact.");
      return;
    }

    const target = hit.pickedMesh;

    if (target === door) {
      doorOpen = !doorOpen;
      door.rotation.y = doorOpen ? -1.3 : 0;
      report(doorOpen ? "Apartment door opened." : "Apartment door closed.");
      return;
    }

    if (target.metadata?.description) {
      report(target.metadata.description);
    } else {
      report("You are exploring Apartment 07.");
    }
  }

  let interactButton = document.getElementById("interact");

  if (!interactButton) {
    interactButton = document.createElement("button");
    interactButton.id = "interact";
    interactButton.textContent = "INTERACT";
    document.body.appendChild(interactButton);
  }

  interactButton.addEventListener("click", interact);

  window.addEventListener("keydown", event => {
    if (event.key.toLowerCase() === "e") interact();
  });

  // MOBILE JOYSTICK
  const joystick = document.createElement("div");

  joystick.style.cssText = `
    position:fixed;
    bottom:35px;
    left:25px;
    width:115px;
    height:115px;
    border-radius:50%;
    background:rgba(125,90,190,.25);
    border:2px solid rgba(255,255,255,.65);
    z-index:9999;
    touch-action:none;
  `;

  const knob = document.createElement("div");

  knob.style.cssText = `
    position:absolute;
    width:48px;
    height:48px;
    left:32px;
    top:32px;
    border-radius:50%;
    background:rgba(220,200,255,.9);
    box-shadow:0 0 15px #a879ff;
  `;

  joystick.appendChild(knob);
  document.body.appendChild(joystick);

  let moveX = 0;
  let moveY = 0;
  let joystickActive = false;
  let pointerId = null;

  joystick.addEventListener("pointerdown", event => {
    joystickActive = true;
    pointerId = event.pointerId;
    joystick.setPointerCapture(pointerId);
    updateJoystick(event);
  });

  function updateJoystick(event) {
    const rect = joystick.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    let x = event.clientX - rect.left - centerX;
    let y = event.clientY - rect.top - centerY;

    const max = 35;
    const length = Math.sqrt(x * x + y * y);

    if (length > max) {
      x = x / length * max;
      y = y / length * max;
    }

    moveX = x / max;
    moveY = y / max;

    knob.style.transform = `translate(${x}px, ${y}px)`;
  }

  joystick.addEventListener("pointermove", event => {
    if (joystickActive && event.pointerId === pointerId) {
      updateJoystick(event);
    }
  });

  function stopJoystick() {
    joystickActive = false;
    pointerId = null;
    moveX = 0;
    moveY = 0;
    knob.style.transform = "translate(0px, 0px)";
  }

  joystick.addEventListener("pointerup", stopJoystick);
  joystick.addEventListener("pointercancel", stopJoystick);

  // MOVE PLAYER
  scene.onBeforeRenderObservable.add(() => {
    if (Math.abs(moveX) + Math.abs(moveY) > 0.05) {
      const forward = camera.getDirection(B.Axis.Z);
      const right = camera.getDirection(B.Axis.X);

      forward.y = 0;
      right.y = 0;

      forward.normalize();
      right.normalize();

      const direction = forward.scale(-moveY)
        .add(right.scale(moveX));

      camera.cameraDirection.addInPlace(
        direction.scale(0.012)
      );
    }

    device.position.y =
      1.2 + Math.sin(Date.now() * 0.002) * 0.12;

    device.rotation.y += 0.008;
  });

  // RESIZE
  window.addEventListener("resize", () => {
    engine.resize();
  });

  engine.runRenderLoop(() => {
    scene.render();
  });

  report("Welcome to AUXUS — Apartment 07. Explore your home.");

} catch (error) {
  console.error("AUXUS error:", error);
  report("AUXUS ERROR: " + error.message);
}
