import {loadYam} from './yam.js';
const chinese = document.documentElement.lang.startsWith('zh');
let library;
const loadLibrary = () => library ||= import('./three/three-viewer.min.js');

function disposeModel(model) {
  const geometries = new Set(), materials = new Set();
  model.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) (Array.isArray(node.material) ? node.material : [node.material]).forEach(mat => materials.add(mat));
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

function mountViewer(host) {
  const frame = host.querySelector('.model-stage');
  const canvas = frame.querySelector('canvas'), poster = frame.querySelector('img');
  let Three, renderer, scene, camera, controls, robot, applyPose, recording;
  let elapsed = 0, playing = true, duration = 0, selected = 'yam';
  let visible = false, pendingFrame = 0, lastTime = null, generation = 0, initialized = false;

  function drawSoon() {
    if (renderer && controls && visible && !document.hidden && !pendingFrame) pendingFrame = requestAnimationFrame(draw);
  }
  function draw(now) {
    pendingFrame = 0;
    if (!visible || document.hidden) { lastTime = null; return; }
    const delta = lastTime === null ? 0 : (now - lastTime) / 1000;
    lastTime = now;
    if (applyPose && playing) {
      elapsed = (elapsed + delta) % (duration + 1 / recording.fps);
      applyPose(Math.min(elapsed,duration));
    }
    controls.update();
    renderer.render(scene,camera);
    if (applyPose && playing) drawSoon();
  }
  function resize() {
    if (!renderer || !frame.clientWidth || !frame.clientHeight) return;
    camera.aspect = frame.clientWidth / frame.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(frame.clientWidth,frame.clientHeight,false);
    drawSoon();
  }
  function resetCamera() {
    if (!robot) return;
    const framing = recording?.view;
    const center = framing ? new Three.Vector3(...framing.target) : new Three.Box3().setFromObject(robot).getCenter(new Three.Vector3());
    const direction = (framing ? new Three.Vector3(...framing.direction) : new Three.Vector3(1.25,.77,1.65)).normalize();
    const right = new Three.Vector3().crossVectors(camera.up,direction).normalize();
    const up = new Three.Vector3().crossVectors(direction,right);
    const tanY = Math.tan(camera.fov * Math.PI / 360), tanX = tanY * camera.aspect;
    const point = new Three.Vector3();
    let distance = 0;
    const include = () => {
      point.sub(center);
      const fit = Math.max(Math.abs(point.dot(right)) / tanX, Math.abs(point.dot(up)) / tanY);
      distance = Math.max(distance, point.dot(direction) + fit * 1.16);
    };
    if (framing) {
      for (const [offset,depth] of framing.horizontal) distance = Math.max(distance,depth + Math.abs(offset) * 1.10 / tanX);
      for (const [offset,depth] of framing.vertical) distance = Math.max(distance,depth + Math.abs(offset) * 1.10 / tanY);
    } else {
      robot.traverse(mesh => {
        if (!mesh.isMesh) return;
        const vertices = mesh.geometry.getAttribute('position');
        for (let i=0; i<vertices.count; i++) { point.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld); include(); }
      });
    }
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(direction,distance);
    camera.near = distance / 700; camera.far = distance * 50;
    camera.updateProjectionMatrix();
    controls.minDistance = distance * .32; controls.maxDistance = distance * 3.4;
    controls.update(); drawSoon();
  }
  async function changeModel(id) {
    selected = id;
    const request = ++generation, asset = host.dataset.root + id;
    const title = document.querySelector('[data-pick="' + id + '"] strong')?.textContent || 'Dual YAM';
    poster.src = asset + '.webp';
    poster.alt = title;
    canvas.setAttribute('aria-label', id === 'yam' ? (chinese ? 'Dual YAM，循环播放第 001599 条关节轨迹' : 'Dual YAM playing trajectory 001599 on a loop') : title + (chinese ? ' 三维模型' : ' 3D model'));
    if (!renderer) return;
    host.classList.remove('ready');
    playing = false;
    try {
      const loaded = id === 'yam' ? await loadYam(Three,asset + '/') : await new Three.GLTFLoader().loadAsync(asset + '.glb');
      if (request !== generation) { disposeModel(loaded.scene); return; }
      if (robot) { scene.remove(robot); disposeModel(robot); }
      robot = loaded.scene; scene.add(robot);
      recording = loaded.recording; applyPose = loaded.applyPose;
      duration = loaded.duration || 0; elapsed = 0; lastTime = null;
      playing = true;
      resize(); resetCamera();
      renderer.render(scene,camera);
      host.dataset.model = id; host.classList.add('ready'); drawSoon();
    } catch { if (request === generation) host.classList.remove('ready'); }
  }
  async function initialize() {
    if (initialized) return;
    initialized = true;
    try {
      Three = await loadLibrary();
      renderer = new Three.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.setClearColor(0xffffff,0);
      scene = new Three.Scene(); camera = new Three.PerspectiveCamera(32,1,.01,100);
      scene.add(new Three.HemisphereLight(0xffffff,0x777a80,1.42));
      const key = new Three.DirectionalLight(0xffffff,2.0);
      key.position.set(-3,5,3); scene.add(key);
      const fill = new Three.DirectionalLight(0xffffff,1);
      fill.position.set(3,1,-3); scene.add(fill);
      controls = new Three.OrbitControls(camera,canvas);
      controls.enablePan = false; controls.rotateSpeed = .7; controls.zoomSpeed = .8;
      controls.addEventListener('change',drawSoon);
      new ResizeObserver(resize).observe(frame);
      resize(); await changeModel(selected);
    } catch { host.classList.remove('ready'); }
  }
  if (host.hasAttribute('data-catalog')) {
    const choices = [...document.querySelectorAll('[data-pick]')];
    const followHash = () => {
      const picked = choices.find(link => link.hash === location.hash);
      if (!picked) return;
      if (selected !== picked.dataset.pick) changeModel(picked.dataset.pick);
      host.scrollIntoView({block:'center'});
    };
    choices.forEach(link=>link.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null,'',link.hash);
      followHash();
    }));
    window.addEventListener('hashchange',followHash);
    followHash();
  }
  canvas.addEventListener('keydown',event => {
    if (!robot) return;
    if (event.code === 'Space' && applyPose) {
      event.preventDefault(); playing = !playing; lastTime = null; drawSoon(); return;
    }
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') return resetCamera();
    const orbit = new Three.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    if (event.key === 'ArrowLeft') orbit.theta -= .18;
    if (event.key === 'ArrowRight') orbit.theta += .18;
    if (event.key === 'ArrowUp') orbit.phi -= .13;
    if (event.key === 'ArrowDown') orbit.phi += .13;
    if (event.key === '+' || event.key === '=') orbit.radius = Math.max(controls.minDistance,orbit.radius * .88);
    if (event.key === '-') orbit.radius = Math.min(controls.maxDistance,orbit.radius / .88);
    camera.position.setFromSpherical(orbit.makeSafe()).add(controls.target); controls.update(); drawSoon();
  });
  document.addEventListener('visibilitychange',() => { lastTime = null; drawSoon(); });
  canvas.addEventListener('webglcontextlost',event => { event.preventDefault(); playing = false; host.classList.remove('ready'); });
  canvas.addEventListener('webglcontextrestored',() => changeModel(selected));
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; lastTime = null;
    if (visible) { initialize(); drawSoon(); }
  },{rootMargin:'100px'}).observe(host);
}
document.querySelectorAll('[data-model-viewer]').forEach(mountViewer);
