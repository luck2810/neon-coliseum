(function (global) {
  'use strict';

  function buildNeonArena(options) {
    const { THREE, scene, mat, floorTexture, panelTexture } = options;
    const halfX = options.halfX || 17;
    const halfZ = options.halfZ || 22;
    const cut = options.cut || 5.5;
    const CYAN = 0x35eaff;
    const PINK = 0xff4ac6;
    const VIOLET = 0xa45bff;
    const DARK = 0x152238;
    const pillars = [];
    const coverBoxes = [];
    const coverTargets = [];
    const wallColliders = [];
    const effectObjects = [];
    const sparkSeeds = [];
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const crystalGeo = new THREE.OctahedronGeometry(0.48, 0);
    const rockMaterials = [
      mat(0x39495f, 0.08, 0.9, 0.28),
      mat(0x4b5a70, 0.12, 0.85, 0.24),
      mat(0x2c3b50, 0.06, 0.94, 0.22)
    ];
    const crystalMaterials = new Map([
      [CYAN, mat(CYAN, 1.5, 0.24, 0.34)],
      [PINK, mat(PINK, 1.5, 0.24, 0.34)]
    ]);
    const rockInstances = rockMaterials.map(() => []);
    const crystalInstances = new Map([[CYAN, []], [PINK, []]]);
    const crackInstances = new Map([
      [CYAN, { large: [], small: [] }],
      [PINK, { large: [], small: [] }]
    ]);
    const rockDummy = new THREE.Object3D();
    const crystalDummy = new THREE.Object3D();
    const hitLocalFrom = { x: 0, y: 0, z: 0 };
    const hitLocalTo = { x: 0, y: 0, z: 0 };
    // Static arena pieces keep their own transforms/materials but share identical immutable geometry buffers.
    const geometryCache = new Map();
    const edgeGeometryCache = new WeakMap();
    function cachedGeometry(type, parameters, create) {
      const key = type + ':' + parameters.map(String).join(',');
      let geometry = geometryCache.get(key);
      if (!geometry) {
        geometry = create();
        geometryCache.set(key, geometry);
      }
      return geometry;
    }
    function boxGeometry(...parameters) { return cachedGeometry('box', parameters, () => new THREE.BoxGeometry(...parameters)); }
    function cylinderGeometry(...parameters) { return cachedGeometry('cylinder', parameters, () => new THREE.CylinderGeometry(...parameters)); }
    function torusGeometry(...parameters) { return cachedGeometry('torus', parameters, () => new THREE.TorusGeometry(...parameters)); }
    function coneGeometry(...parameters) { return cachedGeometry('cone', parameters, () => new THREE.ConeGeometry(...parameters)); }
    function octahedronGeometry(...parameters) { return cachedGeometry('octahedron', parameters, () => new THREE.OctahedronGeometry(...parameters)); }
    function edgesGeometry(source) {
      let geometry = edgeGeometryCache.get(source);
      if (!geometry) {
        geometry = new THREE.EdgesGeometry(source);
        edgeGeometryCache.set(source, geometry);
      }
      return geometry;
    }

    const edgePoints = [
      [-halfX + cut, -halfZ], [halfX - cut, -halfZ],
      [halfX, -halfZ + cut], [halfX, halfZ - cut],
      [halfX - cut, halfZ], [-halfX + cut, halfZ],
      [-halfX, halfZ - cut], [-halfX, -halfZ + cut]
    ];

    function addLineSegments(points, material) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
      const line = new THREE.LineSegments(geometry, material);
      scene.add(line);
      return line;
    }

    function addPolyline(points, material) {
      const verts = [];
      for (let i = 0; i < points.length - 1; i++) {
        verts.push(points[i][0], points[i][1], points[i][2]);
        verts.push(points[i + 1][0], points[i + 1][1], points[i + 1][2]);
      }
      return addLineSegments(verts, material);
    }

    function ringGeometry(radius, tube, color, opacity, start, arc) {
      const mesh = new THREE.Mesh(
        torusGeometry(radius, tube, 5, 64, arc === undefined ? Math.PI * 2 : arc),
        new THREE.MeshBasicMaterial({
          color,
          transparent: opacity < 1,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      mesh.rotation.x = -Math.PI / 2;
      if (start) mesh.rotation.z = start;
      mesh.position.y = 0.055;
      scene.add(mesh);
      return mesh;
    }

    function buildFloor() {
      const shape = new THREE.Shape();
      edgePoints.forEach(([x, z], index) => {
        if (index === 0) shape.moveTo(x, z);
        else shape.lineTo(x, z);
      });
      shape.closePath();
      const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x202b40,
        map: floorTexture,
        roughness: 0.78,
        metalness: 0.52
      });
      const floor = new THREE.Mesh(new THREE.ShapeGeometry(shape), floorMaterial);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.12;
      floor.receiveShadow = true;
      scene.add(floor);

      const gridVerts = [];
      for (let x = -halfX; x <= halfX + 0.001; x += 1) {
        const ax = Math.abs(x);
        const zMax = halfZ - Math.max(0, ax - (halfX - cut));
        gridVerts.push(x, -0.085, -zMax, x, -0.085, zMax);
      }
      for (let z = -halfZ; z <= halfZ + 0.001; z += 1) {
        const az = Math.abs(z);
        const xMax = halfX - Math.max(0, az - (halfZ - cut));
        gridVerts.push(-xMax, -0.085, z, xMax, -0.085, z);
      }
      addLineSegments(gridVerts, new THREE.LineBasicMaterial({
        color: 0x397288,
        transparent: true,
        opacity: 0.28
      }));

      const circuitCyan = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.72 });
      const circuitPink = new THREE.LineBasicMaterial({ color: PINK, transparent: true, opacity: 0.72 });
      const circuits = [
        { x: -1, m: circuitCyan, paths: [[[-15, -17], [-15, -13], [-12, -13], [-12, -9], [-8, -9]], [[-15, 17], [-15, 13], [-12, 13], [-12, 9], [-8, 9]], [[-16, -4], [-12, -4], [-10, -2], [-6, -2]], [[-16, 4], [-12, 4], [-10, 2], [-6, 2]]] },
        { x: 1, m: circuitPink, paths: [[[15, -17], [15, -13], [12, -13], [12, -9], [8, -9]], [[15, 17], [15, 13], [12, 13], [12, 9], [8, 9]], [[16, -4], [12, -4], [10, -2], [6, -2]], [[16, 4], [12, 4], [10, 2], [6, 2]]] }
      ];
      for (const side of circuits) {
        const verts = [];
        for (const path of side.paths) {
          for (let i = 0; i < path.length - 1; i++) {
            verts.push(path[i][0], -0.045, path[i][1], path[i + 1][0], -0.045, path[i + 1][1]);
          }
        }
        addLineSegments(verts, side.m);
      }

      const rimVertices = [];
      const innerVertices = [];
      for (let i = 0; i < edgePoints.length; i++) {
        const a = edgePoints[i];
        const b = edgePoints[(i + 1) % edgePoints.length];
        rimVertices.push(a[0], 0.03, a[1], b[0], 0.03, b[1]);
        innerVertices.push(a[0] * 0.965, 0.025, a[1] * 0.965, b[0] * 0.965, 0.025, b[1] * 0.965);
      }
      addLineSegments(rimVertices, new THREE.LineBasicMaterial({ color: 0xb6c5d9, transparent: true, opacity: 0.78 }));
      addLineSegments(innerVertices, new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.48 }));
    }

    function buildWalls() {
      const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x334158,
        map: panelTexture,
        roughness: 0.58,
        metalness: 0.76,
        side: THREE.DoubleSide
      });
      const trimMaterial = mat(0x6d819a, 0.22, 0.42, 0.7);
      const grilleMaterial = mat(0x8799ad, 0.08, 0.5, 0.72);
      const grilleBar = boxGeometry(0.075, 2.05, 0.09);
      const grille = new THREE.InstancedMesh(grilleBar, grilleMaterial, edgePoints.length * 8);
      grille.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      const equalizerGeometry = boxGeometry(1, 1, 1);
      const equalizerMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 1.2,
        roughness: 0.35,
        metalness: 0.24
      });
      const equalizer = new THREE.InstancedMesh(equalizerGeometry, equalizerMaterial, edgePoints.length * 9);
      equalizer.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      const dummy = new THREE.Object3D();
      const wallHeight = 5.2;
      const wallDepth = 0.72;
      let grillIndex = 0;
      let equalizerIndex = 0;

      for (let i = 0; i < edgePoints.length; i++) {
        const a = edgePoints[i];
        const b = edgePoints[(i + 1) % edgePoints.length];
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const length = Math.hypot(dx, dz);
        const ux = dx / length;
        const uz = dz / length;
        const nx = -uz;
        const nz = ux;
        const rot = Math.atan2(-uz, ux);
        const cx = (a[0] + b[0]) * 0.5;
        const cz = (a[1] + b[1]) * 0.5;
        const core = new THREE.Mesh(boxGeometry(length + 0.12, wallHeight, wallDepth), wallMaterial);
        core.position.set(cx, wallHeight * 0.5, cz);
        core.rotation.y = rot;
        scene.add(core);
        const base = new THREE.Mesh(boxGeometry(length + 0.2, 0.34, wallDepth + 0.16), trimMaterial);
        base.position.set(cx, 0.17, cz);
        base.rotation.y = rot;
        scene.add(base);
        const top = new THREE.Mesh(boxGeometry(length + 0.22, 0.24, wallDepth + 0.2), trimMaterial);
        top.position.set(cx, wallHeight + 0.02, cz);
        top.rotation.y = rot;
        scene.add(top);
        const accentMaterial = mat((i === 0 || i === 1 || i === 7) ? CYAN : (i === 3 || i === 4 || i === 5) ? PINK : VIOLET, 1.4, 0.28, 0.4);
        const accent = new THREE.Mesh(boxGeometry(length * 0.88, 0.075, 0.035), accentMaterial);
        accent.position.set(cx, 4.58, cz);
        accent.rotation.y = rot;
        scene.add(accent);

        wallColliders.push({
          x: cx, z: cz, ux, uz, nx, nz,
          length: length + 0.12,
          thickness: wallDepth + 0.16,
          h: wallHeight + 0.2
        });

        for (let j = 0; j < 8; j++) {
          const t = 0.08 + j * (0.84 / 7);
          const px = a[0] + dx * t + nx * (wallDepth * 0.51);
          const pz = a[1] + dz * t + nz * (wallDepth * 0.51);
          dummy.position.set(px, 3.52, pz);
          dummy.rotation.set(0, rot, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          grille.setMatrixAt(grillIndex++, dummy.matrix);
        }

        for (let j = 0; j < 9; j++) {
          const t = 0.18 + j * 0.08;
          const px = a[0] + dx * t + nx * (wallDepth * 0.53);
          const pz = a[1] + dz * t + nz * (wallDepth * 0.53);
          const bars = [0.58, 1.12, 1.82, 1.26, 0.76, 1.56, 0.96, 1.42, 0.67];
          const barHeight = bars[(j + i * 3) % bars.length];
          dummy.position.set(px, 0.46 + barHeight * 0.5, pz);
          dummy.rotation.set(0, rot, 0);
          dummy.scale.set(0.15, barHeight, 0.12);
          dummy.updateMatrix();
          equalizer.setMatrixAt(equalizerIndex, dummy.matrix);
          const color = px < 0 ? CYAN : PINK;
          equalizer.setColorAt(equalizerIndex, new THREE.Color(color));
          equalizerIndex++;
        }
      }
      grille.count = grillIndex;
      equalizer.count = equalizerIndex;
      grille.instanceMatrix.needsUpdate = true;
      equalizer.instanceMatrix.needsUpdate = true;
      if (grille.instanceColor) grille.instanceColor.needsUpdate = true;
      scene.add(grille, equalizer);

      const cornerPostGeometry = cylinderGeometry(0.22, 0.27, wallHeight + 0.2, 8);
      const cornerPosts = new THREE.InstancedMesh(cornerPostGeometry, trimMaterial, edgePoints.length);
      for (let i = 0; i < edgePoints.length; i++) {
        dummy.position.set(edgePoints[i][0], wallHeight * 0.5, edgePoints[i][1]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cornerPosts.setMatrixAt(i, dummy.matrix);
      }
      scene.add(cornerPosts);
    }

    function addSpotlights() {
      const fixture = mat(0x354258, 0.14, 0.38, 0.74);
      const lenses = [mat(CYAN, 1.8, 0.24, 0.3), mat(PINK, 1.8, 0.24, 0.3)];
      for (const sx of [-1, 1]) {
        const color = sx < 0 ? CYAN : PINK;
        for (const sz of [-1, 1]) {
          const x = sx * 14.2;
          const z = sz * 18.2;
          const housing = new THREE.Mesh(boxGeometry(1.25, 0.32, 0.86), fixture);
          housing.position.set(x, 4.85, z);
          housing.rotation.y = sx * sz * 0.24;
          scene.add(housing);
          const lens = new THREE.Mesh(boxGeometry(0.88, 0.055, 0.56), lenses[sx > 0 ? 1 : 0]);
          lens.position.set(x, 4.66, z);
          scene.add(lens);
          const light = new THREE.PointLight(color, 0.75, 15, 2);
          light.position.set(x, 4.5, z);
          scene.add(light);
          const beamMaterial = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.026,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          const beam = new THREE.Mesh(coneGeometry(1.8, 5.8, 8, 1, true), beamMaterial);
          beam.position.set(x * 0.63, 2.05, z * 0.63);
          beam.rotation.x = Math.PI;
          beam.rotation.z = Math.atan2(x * 0.12, z * 0.12);
          scene.add(beam);
        }
      }
    }

    function createRockCluster(x, z, scale, color, large, seed) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      scene.add(group);
      const rockCount = large ? 7 : 4;
      const spread = large ? 2.18 : 1.34;
      const stoneRadius = large ? 1.05 : 0.7;

      for (let i = 0; i < rockCount; i++) {
        const angle = (Math.PI * 2 * i) / rockCount + seed * 0.37;
        const orbit = (i % 2 ? 0.88 : 1.06) * spread * scale;
        const localX = Math.cos(angle) * orbit;
        const localZ = Math.sin(angle) * orbit * 0.78;
        const rx = stoneRadius * scale * (0.84 + (i % 3) * 0.12);
        rockDummy.position.set(x + localX, 0.58 * scale + (i % 3) * 0.12 * scale, z + localZ);
        rockDummy.scale.set(rx * 1.15, rx * (0.88 + (i % 2) * 0.24), rx * 0.96);
        rockDummy.rotation.set(0.22 * i, angle * 0.55, 0.17 * (i + seed));
        rockDummy.updateMatrix();
        rockInstances[(i + seed) % rockMaterials.length].push(rockDummy.matrix.clone());
        const colliderRadius = large ? 1.04 * scale : 0.68 * scale;
        const h = large ? 2.65 : 1.72;
        pillars.push({ x: x + localX, z: z + localZ, r: colliderRadius, h });
        coverTargets.push({ x: x + localX, z: z + localZ, r: colliderRadius });
      }

      const cracks = crackInstances.get(color)[large ? 'large' : 'small'];
      const crackCount = large ? 5 : 3;
      for (let i = 0; i < crackCount; i++) {
        const angle = seed * 0.7 + i * 2.28;
        const startR = large ? 0.35 : 0.18;
        const endR = large ? 1.24 : 0.82;
        const lift = large ? 1.0 : 0.62;
        cracks.push(x + Math.cos(angle) * startR * scale, lift * scale, z + Math.sin(angle) * startR * scale);
        cracks.push(x + Math.cos(angle + 0.12) * endR * scale, lift * 0.57 * scale, z + Math.sin(angle + 0.12) * endR * scale);
      }

      const crystalCount = large ? 3 : 2;
      for (let i = 0; i < crystalCount; i++) {
        const angle = seed * 0.41 + i * Math.PI * 0.92;
        const distance = (large ? 2.5 : 1.55) * scale;
        crystalDummy.position.set(x + Math.cos(angle) * distance, (large ? 1.0 : 0.7) * scale, z + Math.sin(angle) * distance * 0.8);
        crystalDummy.scale.set(0.72 * scale, (1.05 + (i % 2) * 0.38) * scale, 0.72 * scale);
        crystalDummy.rotation.set(0.16, angle, 0.25);
        crystalDummy.updateMatrix();
        crystalInstances.get(color).push(crystalDummy.matrix.clone());
      }

      if (large) {
        const base = new THREE.Mesh(cylinderGeometry(1.28, 1.48, 0.42, 12), mat(0x27364d, 0.16, 0.58, 0.7));
        base.position.y = 0.2;
        group.add(base);
        const column = new THREE.Mesh(cylinderGeometry(0.94, 1.08, 3.15, 12), mat(0x3d526e, 0.18, 0.48, 0.68));
        column.position.y = 1.82;
        group.add(column);
        const crown = new THREE.Mesh(cylinderGeometry(1.1, 1.1, 0.2, 12), mat(0x75859a, 0.34, 0.42, 0.62));
        crown.position.y = 3.48;
        group.add(crown);
        const band = new THREE.Mesh(torusGeometry(0.98, 0.055, 5, 20), mat(color, 1.45, 0.22, 0.4));
        band.rotation.x = Math.PI / 2;
        band.position.y = 2.62;
        group.add(band);
        pillars.push({ x, z, r: 1.22, h: 3.8 });
        coverTargets.push({ x, z, r: 1.22 });
      }
      return group;
    }

    function addInstancedFormationMeshes() {
      for (let materialIndex = 0; materialIndex < rockMaterials.length; materialIndex++) {
        const matrices = rockInstances[materialIndex];
        if (!matrices.length) continue;
        const rocks = new THREE.InstancedMesh(rockGeo, rockMaterials[materialIndex], matrices.length);
        rocks.instanceMatrix.setUsage(THREE.StaticDrawUsage);
        matrices.forEach((matrix, index) => rocks.setMatrixAt(index, matrix));
        rocks.instanceMatrix.needsUpdate = true;
        scene.add(rocks);
      }

      for (const color of [CYAN, PINK]) {
        const matrices = crystalInstances.get(color);
        if (matrices.length) {
          const crystals = new THREE.InstancedMesh(crystalGeo, crystalMaterials.get(color), matrices.length);
          crystals.instanceMatrix.setUsage(THREE.StaticDrawUsage);
          matrices.forEach((matrix, index) => crystals.setMatrixAt(index, matrix));
          crystals.instanceMatrix.needsUpdate = true;
          scene.add(crystals);
        }

        for (const size of ['large', 'small']) {
          const points = crackInstances.get(color)[size];
          if (!points.length) continue;
          const opacity = size === 'large' ? 0.9 : 0.58;
          addLineSegments(points, new THREE.LineBasicMaterial({
            color,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending
          }));
        }
      }
    }

    function addBarrier(x, z, width, depth, color) {
      const height = 1.58;
      const group = new THREE.Group();
      const base = new THREE.Mesh(boxGeometry(width + 0.16, 0.24, depth + 0.18), mat(0x26354a, 0.16, 0.5, 0.62));
      base.position.y = 0.12;
      group.add(base);
      const fieldMaterial = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.0,
        transparent: true,
        opacity: 0.3,
        roughness: 0.22,
        metalness: 0.32,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      const field = new THREE.Mesh(boxGeometry(width, height, depth), fieldMaterial);
      field.position.y = height * 0.5 + 0.18;
      group.add(field);
      const top = new THREE.Mesh(boxGeometry(width + 0.12, 0.09, depth + 0.16), mat(color, 1.65, 0.24, 0.28));
      top.position.y = height + 0.22;
      group.add(top);
      const edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
      const outline = new THREE.LineSegments(edgesGeometry(field.geometry), edgeMat);
      outline.position.y = field.position.y;
      group.add(outline);
      group.position.set(x, 0, z);
      scene.add(group);
      const box = { x, z, w: width + 0.16, d: depth + 0.18, h: height + 0.22, climbable: false, kind: 'barrier' };
      coverBoxes.push(box);
      coverTargets.push({ x, z, r: Math.hypot(box.w, box.d) * 0.5 });
      return box;
    }

    function addCrate(x, z, width, depth, height) {
      const group = new THREE.Group();
      const bodyGeometry = boxGeometry(width, height, depth);
      const body = new THREE.Mesh(bodyGeometry, new THREE.MeshStandardMaterial({
        color: 0x3b4c64,
        map: panelTexture,
        roughness: 0.53,
        metalness: 0.66
      }));
      body.position.y = height * 0.5;
      group.add(body);
      const cap = new THREE.Mesh(boxGeometry(width + 0.12, 0.12, depth + 0.12), mat(0x71839b, 0.22, 0.42, 0.68));
      cap.position.y = height + 0.06;
      group.add(cap);
      const seam = new THREE.LineSegments(edgesGeometry(bodyGeometry), new THREE.LineBasicMaterial({ color: 0x57eaf7, transparent: true, opacity: 0.55 }));
      seam.position.y = height * 0.5;
      group.add(seam);
      const latch = new THREE.Mesh(boxGeometry(0.16, 0.3, 0.035), mat(0x7ff7ff, 0.8, 0.26, 0.42));
      latch.position.set(0, height * 0.53, depth * 0.5 + 0.022);
      group.add(latch);
      group.position.set(x, 0, z);
      scene.add(group);
      const platform = { x, z, w: width + 0.12, d: depth + 0.12, h: height + 0.12, climbable: true, kind: 'crate' };
      coverBoxes.push(platform);
      coverTargets.push({ x, z, r: Math.hypot(platform.w, platform.d) * 0.5 });
      return platform;
    }

    function addSpawnPad(x, color) {
      const padMaterial = mat(0x24344b, 0.18, 0.5, 0.72);
      const base = new THREE.Mesh(cylinderGeometry(2.18, 2.28, 0.26, 32), padMaterial);
      base.position.set(x, 0.02, 0);
      scene.add(base);
      const inner = new THREE.Mesh(cylinderGeometry(1.38, 1.38, 0.035, 32), mat(color, 0.9, 0.26, 0.3, 0.74));
      inner.position.set(x, 0.17, 0);
      scene.add(inner);
      const ring = new THREE.Mesh(torusGeometry(2.28, 0.09, 6, 48), mat(color, 1.85, 0.2, 0.34));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, 0.19, 0);
      scene.add(ring);
      const innerRing = new THREE.Mesh(torusGeometry(1.42, 0.035, 4, 36), mat(color, 1.3, 0.22, 0.3));
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.set(x, 0.195, 0);
      scene.add(innerRing);
      for (let i = 0; i < 4; i++) {
        const marker = new THREE.Mesh(boxGeometry(0.55, 0.045, 0.08), mat(color, 1.5, 0.2, 0.3));
        const a = i * Math.PI / 2;
        marker.position.set(x + Math.cos(a) * 1.8, 0.19, Math.sin(a) * 1.8);
        marker.rotation.y = -a;
        scene.add(marker);
      }
    }

    function buildEnergyCore() {
      const core = new THREE.Group();
      scene.add(core);
      const leftHalf = new THREE.Mesh(torusGeometry(2.25, 0.075, 6, 48, Math.PI), mat(CYAN, 1.8, 0.2, 0.35));
      leftHalf.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
      leftHalf.position.y = 0.06;
      core.add(leftHalf);
      const rightHalf = new THREE.Mesh(torusGeometry(2.25, 0.075, 6, 48, Math.PI), mat(PINK, 1.8, 0.2, 0.35));
      rightHalf.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
      rightHalf.position.y = 0.06;
      core.add(rightHalf);
      const ring = new THREE.Mesh(torusGeometry(2.85, 0.035, 4, 64), mat(VIOLET, 0.9, 0.22, 0.3));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.045;
      core.add(ring);
      const disk = new THREE.Mesh(cylinderGeometry(0.54, 0.54, 0.08, 24), mat(0x5434a7, 1.1, 0.25, 0.35, 0.86));
      disk.position.y = 0.025;
      core.add(disk);
      const jewel = new THREE.Mesh(octahedronGeometry(0.36, 0), mat(0xe9dbff, 1.65, 0.18, 0.28));
      jewel.position.y = 0.42;
      core.add(jewel);
      const rays = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r0 = 0.78 + (i % 3) * 0.18;
        const r1 = 1.18 + (i % 4) * 0.2;
        const color = Math.cos(a) < 0 ? CYAN : PINK;
        rays.push({ a, r0, r1, mesh: null });
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(Math.cos(a) * r0, 0.09, Math.sin(a) * r0),
            new THREE.Vector3(Math.cos(a + 0.04) * r1, 0.1, Math.sin(a + 0.04) * r1)
          ]),
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending })
        );
        core.add(line);
        rays[rays.length - 1].mesh = line;
      }
      const pointCount = 28;
      const particleGeometry = new THREE.BufferGeometry();
      const particlePositions = new Float32Array(pointCount * 3);
      for (let i = 0; i < pointCount; i++) {
        const a = (i / pointCount) * Math.PI * 2;
        const r = 0.72 + ((i * 7) % 11) * 0.12;
        sparkSeeds.push({ a, r, phase: i * 0.81, direction: i % 2 ? 1 : -1 });
        particlePositions[i * 3] = Math.cos(a) * r;
        particlePositions[i * 3 + 1] = 0.16;
        particlePositions[i * 3 + 2] = Math.sin(a) * r;
      }
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3).setUsage(THREE.DynamicDrawUsage));
      const sparks = new THREE.Points(particleGeometry, new THREE.PointsMaterial({
        color: 0xe4d8ff,
        size: 0.15,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      core.add(sparks);
      effectObjects.push({ core, ring, jewel, sparks, rays });
    }

    buildFloor();
    buildWalls();
    addSpotlights();

    const largeCenters = [
      [-8.55, -13.0, CYAN], [8.55, -13.0, PINK],
      [-8.55, 13.0, CYAN], [8.55, 13.0, PINK]
    ];
    largeCenters.forEach((p, i) => createRockCluster(p[0], p[1], 1, p[2], true, i + 1));

    const smallCenters = [
      [-5.05, -6.55, CYAN], [5.05, -6.55, PINK],
      [-5.05, 6.55, CYAN], [5.05, 6.55, PINK]
    ];
    smallCenters.forEach((p, i) => {
      createRockCluster(p[0], p[1], 0.72, p[2], false, i + 5);
      const sx = p[0] < 0 ? -1 : 1;
      const sz = p[1] < 0 ? -1 : 1;
      addBarrier(p[0] - sx * 1.65, p[1] + sz * 1.65, 2.15, 0.18, p[2]);
      addCrate(p[0] + sx * 2.0, p[1] + sz * 1.75, 1.22, 1.12, 1.18 + (i % 2) * 0.12);
    });

    addInstancedFormationMeshes();
    addSpawnPad(-13.0, CYAN);
    addSpawnPad(13.0, PINK);
    buildEnergyCore();

    function isOutside(x, z, radius) {
      const r = Math.max(0, radius || 0);
      const ax = Math.abs(x);
      const az = Math.abs(z);
      if (ax > halfX - r || az > halfZ - r) return true;
      const cornerX = halfX - cut - r;
      const cornerZ = halfZ - cut - r;
      const diagonalLimit = halfX + halfZ - cut - Math.SQRT2 * r;
      return ax > cornerX && az > cornerZ && ax + az > diagonalLimit;
    }

    function clampInside(pos, radius) {
      const r = Math.max(0, radius || 0);
      pos.x = Math.max(-halfX + r, Math.min(halfX - r, pos.x));
      pos.z = Math.max(-halfZ + r, Math.min(halfZ - r, pos.z));
      const ax = Math.abs(pos.x);
      const az = Math.abs(pos.z);
      const cornerX = halfX - cut - r;
      const cornerZ = halfZ - cut - r;
      const diagonalLimit = halfX + halfZ - cut - Math.SQRT2 * r;
      if (ax > cornerX && az > cornerZ && ax + az > diagonalLimit) {
        const excess = ax + az - diagonalLimit;
        pos.x = Math.sign(pos.x) * (ax - excess * 0.5);
        pos.z = Math.sign(pos.z) * (az - excess * 0.5);
      }
      return pos;
    }

    function isBlocked(pos, radius) {
      const r = radius === undefined ? 0.42 : radius;
      const y = Math.max(0, pos.y || 0);
      if (isOutside(pos.x, pos.z, r)) return true;
      for (const p of pillars) {
        if (y >= p.h - 0.02) continue;
        const dx = pos.x - p.x;
        const dz = pos.z - p.z;
        if (dx * dx + dz * dz < (p.r + r) * (p.r + r)) return true;
      }
      for (const b of coverBoxes) {
        if (y >= b.h - 0.02) continue;
        if (Math.abs(pos.x - b.x) < b.w * 0.5 + r && Math.abs(pos.z - b.z) < b.d * 0.5 + r) return true;
      }
      for (const w of wallColliders) {
        if (y >= w.h - 0.02) continue;
        const dx = pos.x - w.x;
        const dz = pos.z - w.z;
        const localX = dx * w.ux + dz * w.uz;
        const localZ = dx * w.nx + dz * w.nz;
        if (Math.abs(localX) < w.length * 0.5 + r && Math.abs(localZ) < w.thickness * 0.5 + r) return true;
      }
      return false;
    }

    function segmentBoxT(from, to, minX, minY, minZ, maxX, maxY, maxZ) {
      let lo = 0;
      let hi = 1;
      let a;
      let b;
      let d = to.x - from.x;
      if (Math.abs(d) < 1e-9) {
        if (from.x < minX || from.x > maxX) return Infinity;
      } else {
        a = (minX - from.x) / d;
        b = (maxX - from.x) / d;
        if (a > b) { const t = a; a = b; b = t; }
        lo = Math.max(lo, a);
        hi = Math.min(hi, b);
        if (lo > hi) return Infinity;
      }
      d = to.y - from.y;
      if (Math.abs(d) < 1e-9) {
        if (from.y < minY || from.y > maxY) return Infinity;
      } else {
        a = (minY - from.y) / d;
        b = (maxY - from.y) / d;
        if (a > b) { const t = a; a = b; b = t; }
        lo = Math.max(lo, a);
        hi = Math.min(hi, b);
        if (lo > hi) return Infinity;
      }
      d = to.z - from.z;
      if (Math.abs(d) < 1e-9) {
        if (from.z < minZ || from.z > maxZ) return Infinity;
      } else {
        a = (minZ - from.z) / d;
        b = (maxZ - from.z) / d;
        if (a > b) { const t = a; a = b; b = t; }
        lo = Math.max(lo, a);
        hi = Math.min(hi, b);
        if (lo > hi) return Infinity;
      }
      return lo;
    }

    function firstHitT(from, to, radius) {
      const r = radius || 0;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dz = to.z - from.z;
      const lenSq = dx * dx + dz * dz;
      let best = Infinity;
      for (const p of pillars) {
        const t = lenSq > 1e-9 ? Math.max(0, Math.min(1, ((p.x - from.x) * dx + (p.z - from.z) * dz) / lenSq)) : 0;
        const x = from.x + dx * t;
        const z = from.z + dz * t;
        const y = from.y + dy * t;
        if ((x - p.x) ** 2 + (z - p.z) ** 2 < (p.r * 0.88 + r) ** 2 && y < p.h + r) best = Math.min(best, t);
      }
      for (const b of coverBoxes) {
        best = Math.min(best, segmentBoxT(
          from, to,
          b.x - b.w * 0.5 - r, -r, b.z - b.d * 0.5 - r,
          b.x + b.w * 0.5 + r, b.h + r, b.z + b.d * 0.5 + r
        ));
      }
      for (const w of wallColliders) {
        const fromDx = from.x - w.x;
        const fromDz = from.z - w.z;
        const toDx = to.x - w.x;
        const toDz = to.z - w.z;
        hitLocalFrom.x = fromDx * w.ux + fromDz * w.uz;
        hitLocalFrom.y = from.y;
        hitLocalFrom.z = fromDx * w.nx + fromDz * w.nz;
        hitLocalTo.x = toDx * w.ux + toDz * w.uz;
        hitLocalTo.y = to.y;
        hitLocalTo.z = toDx * w.nx + toDz * w.nz;
        best = Math.min(best, segmentBoxT(
          hitLocalFrom, hitLocalTo,
          -w.length * 0.5 - r, -r, -w.thickness * 0.5 - r,
          w.length * 0.5 + r, w.h + r, w.thickness * 0.5 + r
        ));
      }
      return best;
    }

    function landingHeight(x, z, previousY, nextY) {
      let height = 0;
      for (const b of coverBoxes) {
        if (!b.climbable) continue;
        const inside = Math.abs(x - b.x) <= b.w * 0.5 - 0.08 && Math.abs(z - b.z) <= b.d * 0.5 - 0.08;
        if (inside && previousY >= b.h - 0.08 && nextY <= b.h && b.h > height) height = b.h;
      }
      return height;
    }

    function update(dt, now) {
      const time = (now || 0) * 0.001;
      for (const effect of effectObjects) {
        effect.core.rotation.y = Math.sin(time * 0.3) * 0.018;
        effect.ring.rotation.z = time * 0.14;
        effect.jewel.rotation.y = time * 0.92;
        effect.jewel.rotation.x = Math.sin(time * 1.2) * 0.16;
        const positions = effect.sparks.geometry.attributes.position;
        for (let i = 0; i < sparkSeeds.length; i++) {
          const seed = sparkSeeds[i];
          const a = seed.a + time * seed.direction * 0.44;
          const r = seed.r + Math.sin(time * 3.1 + seed.phase) * 0.08;
          positions.setXYZ(i, Math.cos(a) * r, 0.12 + Math.abs(Math.sin(time * 2.8 + seed.phase)) * 0.3, Math.sin(a) * r);
        }
        positions.needsUpdate = true;
      }
    }

    return {
      pillars,
      coverBoxes,
      coverTargets,
      wallColliders,
      isOutside,
      clampInside,
      isBlocked,
      firstHitT,
      landingHeight,
      update,
      layout: {
        halfX, halfZ, cut,
        spawns: [{ x: -13, z: 0, side: 'cyan' }, { x: 13, z: 0, side: 'magenta' }],
        largeRocks: largeCenters.map((p) => ({ x: p[0], z: p[1] })),
        smallCovers: smallCenters.map((p) => ({ x: p[0], z: p[1] })),
        colliders: { rocks: pillars.length, boxes: coverBoxes.length, walls: wallColliders.length }
      }
    };
  }

  global.buildNeonArena = buildNeonArena;
})(window);
