// The GLBs are static snapshots of the console's URDF meshes in the robot's initial pose.
const chinese = document.documentElement.lang.startsWith('zh');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let library;
const loadLibrary = () => library ||= import('./vendor/three-viewer.min.js');

function disposeGroup(group) {
  const geometries = new Set();
  const materials = new Set();
  group.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) (Array.isArray(node.material) ? node.material : [node.material]).forEach(m => materials.add(m));
  });
  geometries.forEach(g => g.dispose());
  materials.forEach(m => m.dispose());
}

async function mountViewer(host) {
  const frame = host.querySelector('.model-stage');
  const canvas = frame.querySelector('canvas');
  const poster = frame.querySelector('img');
  const status = frame.querySelector('[role=status]');
  const select = host.querySelector('select');
  const spin = host.querySelector('[data-spin]');
  const reset = host.querySelector('[data-reset]');
  let renderer, scene, camera, controls, robot, Three;
  let renderFrame = 0;
  let visible = false;
  let requested = 0;
  let initialized = false;
  let automatic = false;
  let lastTime = 0;
  let homeDistance = 2;
  let homeDirection;
  const url = suffix => host.dataset.root + select.value + suffix;

  function setSpin(value) {
    automatic = value;
    spin.setAttribute('aria-pressed', String(value));
    if (controls) controls.autoRotate = value;
    drawSoon();
  }
  function drawSoon() {
    if (renderer && visible && !document.hidden && !renderFrame) renderFrame = requestAnimationFrame(draw);
  }
  function draw(now) {
    renderFrame = 0;
    if (!visible || document.hidden) return;
    controls.update(Math.min((now - (lastTime || now)) / 1000, .08));
    lastTime = now;
    renderer.render(scene, camera);
    if (automatic) drawSoon();
  }
  function resize() {
    if (!renderer || !frame.clientWidth || !frame.clientHeight) return;
    camera.aspect = frame.clientWidth / frame.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(frame.clientWidth, frame.clientHeight, false);
    drawSoon();
  }
  function resetCamera() {
    if (!robot) return;
    const box = new Three.Box3().setFromObject(robot);
    const center = box.getCenter(new Three.Vector3());
    homeDirection = new Three.Vector3(1.25, .77, 1.65).normalize();
    const right = new Three.Vector3().crossVectors(camera.up, homeDirection).normalize();
    const up = new Three.Vector3().crossVectors(homeDirection, right);
    const tanY = Math.tan(camera.fov * Math.PI / 360);
    const tanX = tanY * camera.aspect;
    const point = new Three.Vector3();
    homeDistance = 0;
    robot.traverse(mesh => {
      if (!mesh.isMesh) return;
      const vertices = mesh.geometry.getAttribute('position');
      for (let i = 0; i < vertices.count; i++) {
        point.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld).sub(center);
        const fit = Math.max(Math.abs(point.dot(right)) / tanX, Math.abs(point.dot(up)) / tanY);
        homeDistance = Math.max(homeDistance, point.dot(homeDirection) + fit * 1.18);
      }
    });
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(homeDirection, homeDistance);
    camera.near = Math.max(homeDistance / 700, .0001);
    camera.far = homeDistance * 50;
    camera.updateProjectionMatrix();
    controls.minDistance = homeDistance * .32;
    controls.maxDistance = homeDistance * 3.4;
    controls.update();
    drawSoon();
  }
  function fallback(message) {
    host.classList.remove('ready');
    host.classList.add('static');
    status.textContent = message;
    spin.disabled = reset.disabled = true;
    setSpin(false);
  }
  async function changeModel() {
    const generation = ++requested;
    const title = select.selectedOptions[0].textContent;
    poster.src = url('.svg');
    poster.alt = title;
    canvas.setAttribute('aria-label', title + (chinese ? ' 三维模型，方向键可旋转' : ' 3D model. Use arrow keys to rotate'));
    if (!renderer) return;
    host.classList.remove('ready', 'static');
    status.textContent = chinese ? '正在载入三维模型…' : 'Loading 3D model…';
    spin.disabled = reset.disabled = true;
    try {
      const {scene: model} = await new Three.GLTFLoader().loadAsync(url('.glb'));
      if (generation !== requested) { disposeGroup(model); return; }
      const edges = new Map();
      const lineMaterial = new Three.LineBasicMaterial({color: 0x303030, transparent: true, opacity: .25});
      const meshes = [];
      model.traverse(node => { if (node.isMesh) meshes.push(node); });
      meshes.forEach(mesh => {
        mesh.material.polygonOffset = true;
        mesh.material.polygonOffsetFactor = 1;
        mesh.material.polygonOffsetUnits = 1;
        if (!edges.has(mesh.geometry)) edges.set(mesh.geometry, new Three.EdgesGeometry(mesh.geometry, 48));
        const lines = new Three.LineSegments(edges.get(mesh.geometry), lineMaterial);
        mesh.add(lines);
      });
      if (robot) { scene.remove(robot); disposeGroup(robot); }
      robot = model;
      scene.add(robot);
      resize(); resetCamera();
      renderer.render(scene, camera);
      status.textContent = '';
      spin.disabled = reset.disabled = false;
      host.classList.add('ready');
      host.dataset.model = select.value;
    } catch {
      if (generation === requested) fallback(chinese ? '三维暂不可用，当前显示模型线图。' : '3D unavailable. Showing the model drawing.');
    }
  }
  async function initialize() {
    if (initialized) return;
    initialized = true;
    try {
      Three = await loadLibrary();
      renderer = new Three.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'low-power'});
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setClearColor(0xffffff, 0);
      scene = new Three.Scene();
      camera = new Three.PerspectiveCamera(32, 1, .01, 100);
      scene.add(new Three.HemisphereLight(0xffffff, 0x797979, 1.55));
      const key = new Three.DirectionalLight(0xffffff, 2.45);
      key.position.set(-2, 5, 4); scene.add(key);
      const rim = new Three.DirectionalLight(0xffffff, .85);
      rim.position.set(4, 2, -2); scene.add(rim);
      controls = new Three.OrbitControls(camera, canvas);
      controls.enablePan = false;
      controls.enableDamping = false;
      controls.rotateSpeed = .7;
      controls.zoomSpeed = .8;
      controls.autoRotateSpeed = 1.25;
      controls.addEventListener('change', drawSoon);
      controls.addEventListener('start', () => setSpin(false));
      new ResizeObserver(resize).observe(frame);
      resize();
      await changeModel();
    } catch {
      fallback(chinese ? '当前浏览器显示着色线图。' : 'Showing the shaded drawing in this browser.');
    }
  }
  function pick(id) {
    if (![...select.options].some(option => option.value === id)) return;
    select.value = id;
    setSpin(false);
    changeModel();
    host.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center'});
    if (initialized && renderer) canvas.focus({preventScroll: true});
  }
  document.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click', () => pick(button.dataset.pick)));
  select.addEventListener('change', () => { setSpin(false); changeModel(); });
  reset.addEventListener('click', () => { setSpin(false); resetCamera(); });
  spin.addEventListener('click', () => setSpin(!automatic));
  canvas.addEventListener('keydown', event => {
    if (!robot || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(event.key)) return;
    event.preventDefault(); setSpin(false);
    if (event.key === 'Home') return resetCamera();
    const orbit = new Three.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    if (event.key === 'ArrowLeft') orbit.theta -= .18;
    if (event.key === 'ArrowRight') orbit.theta += .18;
    if (event.key === 'ArrowUp') orbit.phi -= .13;
    if (event.key === 'ArrowDown') orbit.phi += .13;
    if (event.key === '+' || event.key === '=') orbit.radius = Math.max(controls.minDistance, orbit.radius * .88);
    if (event.key === '-') orbit.radius = Math.min(controls.maxDistance, orbit.radius / .88);
    orbit.makeSafe();
    camera.position.setFromSpherical(orbit).add(controls.target); controls.update(); drawSoon();
  });
  document.addEventListener('visibilitychange', drawSoon);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fallback(chinese ? '图形上下文已暂停，当前显示模型线图。' : 'Graphics paused. Showing the model drawing.');
  });
  canvas.addEventListener('webglcontextrestored', changeModel);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) { initialize(); lastTime = 0; drawSoon(); }
  }, {rootMargin:'80px'}).observe(host);
}

document.querySelectorAll('[data-model-viewer]').forEach(mountViewer);
