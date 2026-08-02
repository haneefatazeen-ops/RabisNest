/* ===========================================================
   RabisNest — scroll-driven 3D honey scene (Three.js r128)
   Fixed background canvas: procedural glass jar + honey,
   honeycomb field, pollen particles, warm cinematic lighting.
   =========================================================== */
(function(){
  'use strict';

  if (typeof THREE === 'undefined') return;

  var canvas = document.getElementById('honey-scene');
  if (!canvas) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.innerWidth < 760;

  var PALETTE = {
    honey: 0xC8681A,
    honeyLight: 0xE8891F,
    brown: 0x5C3317,
    brownLight: 0x8B5E3C,
    cream: 0xFDF6EC
  };

  /* ---------------- Renderer / Scene / Camera ---------------- */
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  function resize(){
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---------------- Lighting ---------------- */
  var ambient = new THREE.AmbientLight(0xffe0b0, 0.55);
  scene.add(ambient);

  var keyLight = new THREE.PointLight(PALETTE.honeyLight, 2.4, 30, 2);
  keyLight.position.set(3.5, 3, 5);
  scene.add(keyLight);

  var rimLight = new THREE.PointLight(PALETTE.cream, 1.1, 30, 2);
  rimLight.position.set(-4, 2, -3);
  scene.add(rimLight);

  var fillLight = new THREE.DirectionalLight(0xfff2df, 0.35);
  fillLight.position.set(-2, -1, 4);
  scene.add(fillLight);

  /* ===========================================================
     Procedural honey jar — LatheGeometry
     =========================================================== */
  var jarGroup = new THREE.Group();

  // Jar silhouette profile (x = radius, y = height), base -> shoulder -> neck -> rim
  var profilePts = [
    new THREE.Vector2(0.00, 0.00),
    new THREE.Vector2(0.62, 0.00),
    new THREE.Vector2(0.68, 0.05),
    new THREE.Vector2(0.70, 0.55),
    new THREE.Vector2(0.66, 1.05),
    new THREE.Vector2(0.50, 1.35), // shoulder
    new THREE.Vector2(0.34, 1.48),
    new THREE.Vector2(0.32, 1.62), // neck
    new THREE.Vector2(0.36, 1.68), // rim lip
    new THREE.Vector2(0.32, 1.72)
  ];

  var glassGeo = new THREE.LatheGeometry(profilePts, 48);
  var glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  var glassMesh = new THREE.Mesh(glassGeo, glassMat);
  jarGroup.add(glassMesh);

  // Honey fill — slightly inset lathe, emissive amber
  var honeyPts = [
    new THREE.Vector2(0.00, 0.02),
    new THREE.Vector2(0.58, 0.02),
    new THREE.Vector2(0.64, 0.08),
    new THREE.Vector2(0.66, 0.50),
    new THREE.Vector2(0.60, 1.00),
    new THREE.Vector2(0.46, 1.22)
  ];
  var honeyGeo = new THREE.LatheGeometry(honeyPts, 48);
  var honeyMat = new THREE.MeshPhysicalMaterial({
    color: PALETTE.honey,
    emissive: PALETTE.honeyLight,
    emissiveIntensity: 0.55,
    metalness: 0.1,
    roughness: 0.25,
    transparent: true,
    opacity: 0.92,
    clearcoat: 0.5
  });
  var honeyMesh = new THREE.Mesh(honeyGeo, honeyMat);
  jarGroup.add(honeyMesh);

  // Metal lid
  var lidGeo = new THREE.CylinderGeometry(0.40, 0.38, 0.24, 32);
  var lidMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brown,
    metalness: 0.6,
    roughness: 0.35
  });
  var lidMesh = new THREE.Mesh(lidGeo, lidMat);
  lidMesh.position.y = 1.84;
  jarGroup.add(lidMesh);

  jarGroup.scale.setScalar(isMobile ? 0.95 : 1.35);
  jarGroup.position.set(isMobile ? 1.9 : 1.6, isMobile ? -2.4 : -0.6, isMobile ? -1.5 : 0);
  jarGroup.rotation.y = 0.4;
  scene.add(jarGroup);

  /* ===========================================================
     Honeycomb field — extruded hexagons
     =========================================================== */
  var honeycombGroup = new THREE.Group();

  function makeHexShape(radius){
    var shape = new THREE.Shape();
    for (var i = 0; i < 6; i++){
      var angle = (Math.PI / 3) * i;
      var x = radius * Math.cos(angle);
      var y = radius * Math.sin(angle);
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }

  var hexShape = makeHexShape(0.42);
  var hexExtrudeSettings = { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 };
  var hexGeo = new THREE.ExtrudeGeometry(hexShape, hexExtrudeSettings);
  var hexMat = new THREE.MeshPhysicalMaterial({
    color: PALETTE.honeyLight,
    transparent: true,
    opacity: 0.16,
    roughness: 0.4,
    metalness: 0.1,
    emissive: PALETTE.honey,
    emissiveIntensity: 0.2,
    side: THREE.DoubleSide
  });

  var hexCount = isMobile ? 26 : 60;
  var hexMeshes = [];
  for (var h = 0; h < hexCount; h++){
    var hex = new THREE.Mesh(hexGeo, hexMat);
    var radiusSpread = 9;
    hex.position.set(
      (Math.random() - 0.5) * radiusSpread,
      (Math.random() - 0.5) * radiusSpread * 0.7,
      -3 - Math.random() * 10
    );
    hex.rotation.z = Math.random() * Math.PI;
    hex.rotation.x = (Math.random() - 0.5) * 0.3;
    hex.userData.driftSpeed = 0.04 + Math.random() * 0.08;
    hex.userData.rotSpeed = (Math.random() - 0.5) * 0.05;
    honeycombGroup.add(hex);
    hexMeshes.push(hex);
  }
  honeycombGroup.visible = false; // fades in for Origin section
  scene.add(honeycombGroup);

  /* ===========================================================
     Pollen particles — Points with soft radial sprite
     =========================================================== */
  function makeSprite(){
    var size = 64;
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    grad.addColorStop(0, 'rgba(255,220,150,1)');
    grad.addColorStop(0.4, 'rgba(232,137,31,0.6)');
    grad.addColorStop(1, 'rgba(232,137,31,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }
  var pollenTexture = makeSprite();

  var pollenCount = isMobile ? 90 : 220;
  var pollenGeo = new THREE.BufferGeometry();
  var pollenPositions = new Float32Array(pollenCount * 3);
  var pollenSpeeds = new Float32Array(pollenCount);
  for (var p = 0; p < pollenCount; p++){
    pollenPositions[p*3]     = (Math.random() - 0.5) * 14;
    pollenPositions[p*3 + 1] = (Math.random() - 0.5) * 10;
    pollenPositions[p*3 + 2] = -2 - Math.random() * 12;
    pollenSpeeds[p] = 0.15 + Math.random() * 0.35;
  }
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPositions, 3));

  var pollenMat = new THREE.PointsMaterial({
    size: 0.12,
    map: pollenTexture,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: PALETTE.honeyLight,
    opacity: 0.75
  });
  var pollen = new THREE.Points(pollenGeo, pollenMat);
  scene.add(pollen);

  /* ===========================================================
     Scroll-driven camera + scene choreography
     =========================================================== */
  var scrollProgress = 0; // 0..1
  var targetProgress = 0;

  function updateScrollProgress(){
    var max = document.documentElement.scrollHeight - window.innerHeight;
    targetProgress = max > 0 ? window.scrollY / max : 0;
  }
  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress);

  // camera / jar target states per scroll beat
  var camStart = new THREE.Vector3(0, 0, isMobile ? 11 : 9);
  var camOrigin = new THREE.Vector3(-1.2, 0.4, 6.5);
  var camDeep = new THREE.Vector3(0, 1.2, 12);

  var jarPosStart = isMobile
    ? new THREE.Vector3(1.9, -2.4, -1.5)
    : new THREE.Vector3(1.6, -0.6, 0);
  var jarPosOrigin = new THREE.Vector3(5.8, -3.6, -6.5);
  var jarPosDeep = new THREE.Vector3(6.5, -4.5, -9);

  var jarScaleStart = isMobile ? 0.95 : 1.35;
  var jarScaleFaded = 0.35;

  var tmpCamTarget = new THREE.Vector3();
  var tmpJarTarget = new THREE.Vector3();

  function lerpVec3(out, a, b, t){
    out.set(
      a.x + (b.x - a.x) * t,
      a.y + (b.y - a.y) * t,
      a.z + (b.z - a.z) * t
    );
  }

  var clock = new THREE.Clock();

  function renderFrame(){
    var t = clock.getElapsedTime();

    // Beat 0 -> 0.18: hero (jar centerpiece)
    // Beat 0.18 -> 0.42: origin (camera pulls back, jar slides aside, honeycomb+pollen appear)
    // Beat 0.42+: settle, recede, still warm ambience
    var p = scrollProgress;

    var jarScaleTarget, jarOpacityTarget;

    if (p < 0.2){
      var localT = p / 0.2;
      lerpVec3(tmpCamTarget, camStart, camOrigin, localT);
      lerpVec3(tmpJarTarget, jarPosStart, jarPosOrigin, localT);
      honeycombGroup.visible = localT > 0.05;
      hexMat.opacity = 0.16 * localT;
      pollenMat.opacity = 0.75 * Math.min(1, localT * 1.4);
      jarScaleTarget = jarScaleStart + (jarScaleFaded - jarScaleStart) * localT;
      jarOpacityTarget = 1 - localT * 0.75;
    } else if (p < 0.45){
      var localT2 = (p - 0.2) / 0.25;
      lerpVec3(tmpCamTarget, camOrigin, camDeep, localT2);
      lerpVec3(tmpJarTarget, jarPosOrigin, jarPosDeep, localT2);
      honeycombGroup.visible = true;
      hexMat.opacity = 0.16;
      pollenMat.opacity = 0.75;
      jarScaleTarget = jarScaleFaded * (1 - localT2 * 0.4);
      jarOpacityTarget = 0.25 * (1 - localT2 * 0.7);
    } else {
      tmpCamTarget.copy(camDeep);
      tmpJarTarget.copy(jarPosDeep);
      honeycombGroup.visible = true;
      hexMat.opacity = 0.10;
      pollenMat.opacity = 0.4;
      jarScaleTarget = jarScaleFaded * 0.6;
      jarOpacityTarget = 0.08;
    }

    jarGroup.scale.setScalar(
      jarGroup.scale.x + (jarScaleTarget - jarGroup.scale.x) * 0.06
    );
    glassMat.opacity = 0.28 * jarOpacityTarget;
    honeyMat.opacity = Math.max(0.15, 0.92 * jarOpacityTarget);

    if (!reduceMotion){
      camera.position.lerp(tmpCamTarget, 0.06);
      jarGroup.position.lerp(tmpJarTarget, 0.06);

      // idle bob + slow rotation
      jarGroup.rotation.y = 0.4 + t * 0.15;
      jarGroup.position.y += Math.sin(t * 0.8) * 0.03;

      // honeycomb drift
      hexMeshes.forEach(function(hex){
        hex.rotation.z += hex.userData.rotSpeed * 0.01;
        hex.position.y += Math.sin(t * hex.userData.driftSpeed) * 0.002;
      });

      // pollen upward drift with wraparound
      var posAttr = pollenGeo.attributes.position;
      for (var i = 0; i < pollenCount; i++){
        var idx = i * 3 + 1;
        posAttr.array[idx] += pollenSpeeds[i] * 0.01;
        if (posAttr.array[idx] > 6){
          posAttr.array[idx] = -6;
        }
      }
      posAttr.needsUpdate = true;

      keyLight.intensity = 2.2 + Math.sin(t * 0.6) * 0.2;
    } else {
      camera.position.copy(tmpCamTarget);
      jarGroup.position.copy(tmpJarTarget);
    }

    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  function animate(){
    scrollProgress += (targetProgress - scrollProgress) * 0.08;
    renderFrame();
    requestAnimationFrame(animate);
  }

  if (reduceMotion){
    // Render a single static warm frame, no RAF loop.
    scrollProgress = targetProgress;
    renderFrame();
  } else {
    animate();
  }

})();
