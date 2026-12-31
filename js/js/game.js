
const canvas = document.getElementById("gameCanvas");
const message = document.getElementById("message");

function report(text) {
  message.textContent = text;
  message.style.opacity = "1";
}

try {
  if (!window.BABYLON) {
    throw new Error("Babylon.js did not load. Check your internet connection.");
  }

  const engine = new BABYLON.Engine(canvas, true, {
    preserveDrawingBuffer: true,
    stencil: true
  });

  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.025, 0.035, 0.08, 1);

  // Camera
  const camera = new BABYLON.UniversalCamera(
    "player",
    new BABYLON.Vector3(0, 1.7, -4),
    scene
  );

  camera.setTarget(new BABYLON.Vector3(0, 1.5, 2));
  camera.speed = 0.15;
  camera.angularSensibility = 3000;
  camera.minZ = 0.1;
  camera.attachControl(canvas, true);

  // Lighting
  const light = new BABYLON.HemisphericLight(
    "ambient",
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  light.intensity = 0.9;

  const purpleLight = new BABYLON.PointLight(
    "purpleLight",
    new BABYLON.Vector3(0, 2.8, 0),
    scene
  );
  purpleLight.diffuse = new BABYLON.Color3(0.5, 0.3, 1);
  purpleLight.intensity = 0.8;

  // Materials
  function material(name, color, emissive = null) {
    const mat = new BABYLON.StandardMaterial(name, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(color);

    if (emissive) {
      mat.emissiveColor = BABYLON.Color3.FromHexString(emissive);
    }

    return mat;
  }

  const floorMat = material("floor", "#383747");
  const wallMat = material("wall", "#55536b");
  const furnitureMat = material("furniture", "#24243b");
  const glowMat = material("glow", "#8b65ff", "#6540ff");
  const glassMat = material("glass", "#183a59", "#102b48");

  // Create 3D objects
  function box(name, x, y, z, w, h, d, mat) {
    const mesh = BABYLON.MeshBuilder.CreateBox(name, {
      width: w,
      height: h,
      depth: d
    }, scene);

    mesh.position.set(x, y, z);
    mesh.material = mat;
    return mesh;
  }

  // Apartment structure
  box("floor", 0, -0.15, 0, 12, 0.3, 12, floorMat);
  box("ceiling", 0, 3.5, 0, 12, 0.2, 12, wallMat);

  box("backWall", 0, 1.7, 6, 12, 3.4, 0.2, wallMat);
  box("leftWall", -6, 1.7, 0, 0.2, 3.4, 12, wallMat);
  box("rightWall", 6, 1.7, 0, 0.2, 3.4, 12, wallMat);

  box("frontLeft", -4.3, 1.7, -6, 3.4, 3.4, 0.2, wallMat);
  box("frontRight", 4.3, 1.7, -6, 3.4, 3.4, 0.2, wallMat);
  box("frontTop", 0, 3, -6, 5.2, 0.8, 0.2, wallMat);

  // Window
  const windowMesh = box(
    "window", 0, 2, 5.82, 4, 2.4, 0.05, glassMat
  );

  windowMesh.metadata = {
    description: "You are looking out over Veyra City."
  };

  // Sofa
  box("sofa", -2, 0.45, 1, 3, 0.6, 1.2, furnitureMat);
  box("sofaBack", -2, 1, 1.5, 3, 1, 0.3, furnitureMat);

  // Coffee table
  box("table", -2, 0.8, -1, 2, 0.12, 1, floorMat);

  // Bookshelf
  const shelf = box(
    "bookshelf", -4.7, 1.3, 3, 1.5, 2.6, 0.5, furnitureMat
  );

  shelf.metadata = {
    description: "A collection of unusual books."
  };

  // Computer
  box("desk", 3.5, 0.9, 2, 2, 0.15, 1, furnitureMat);

  const computer = box(
    "computer", 3.5, 1.7, 2.35, 1.2, 0.8, 0.12, glowMat
  );

  computer.metadata = {
    description: "The computer displays an unfamiliar message."
  };

  // Mysterious device
  const device = BABYLON.MeshBuilder.CreateSphere(
    "device",
    { diameter: 0.65, segments: 24 },
    scene
  );

  device.position.set(1.2, 1.2, 0);
  device.material = glowMat;
  device.metadata = {
    description: "A mysterious device emits a violet glow."
  };

  // Door
  const door = box(
    "door", 0, 1.3, -5.82, 1.2, 2.6, 0.12, furnitureMat
  );

  door.metadata = {
    description: "Apartment 07. The corridor is coming soon."
  };

  // Make the glowing device float
  scene.registerBeforeRender(() => {
    device.position.y = 1.2 + Math.sin(Date.now() * 0.002) * 0.12;
    device.rotation.y += 0.008;
  });

  // Interactions
  function interact() {
    const ray = camera.getForwardRay(4);
    const hit = scene.pickWithRay(ray);

    if (hit.hit && hit.pickedMesh.metadata?.description) {
      report(hit.pickedMesh.metadata.description);
    } else {
      report("Explore your surroundings.");
    }
  }

  document.getElementById("interact")
    .addEventListener("click", interact);

  window.addEventListener("keydown", event => {
    if (event.key.toLowerCase() === "e") interact();
  });

  // Render
  engine.runRenderLoop(() => {
    scene.render();
  });

  window.addEventListener("resize", () => {
    engine.resize();
  });

  report("Welcome to AUXUS — Apartment 07");

} catch (error) {
  console.error("AUXUS error:", error);
  report("3D ERROR: " + error.message);
}
