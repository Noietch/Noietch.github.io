// Two copies of the upstream single-arm URDF use EVA's dual-YAM mounts and joint mapping.
async function fetchFile(url, json = false) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load ' + url);
  return json ? response.json() : response.text();
}

const numbers = (element, attr, fallback) => (element?.getAttribute(attr) || fallback).trim().split(/\s+/).map(Number);
function applyOrigin(object, origin) {
  object.position.fromArray(numbers(origin,'xyz','0 0 0'));
  const [roll,pitch,yaw] = numbers(origin,'rpy','0 0 0');
  object.rotation.set(roll,pitch,yaw,'ZYX');
}

export async function loadYam(Three, base) {
  const [xml, recording] = await Promise.all([
    fetchFile(base + 'yam.urdf'), fetchFile(base + 'episode_001599.json',true)
  ]);
  const document = new DOMParser().parseFromString(xml,'application/xml');
  if (document.querySelector('parsererror')) throw new Error('Invalid YAM URDF');
  const links = [...document.documentElement.querySelectorAll(':scope > link')];
  const joints = [...document.documentElement.querySelectorAll(':scope > joint')];
  const meshFiles = [...new Set([...document.querySelectorAll('visual mesh')].map(mesh=>mesh.getAttribute('filename')))];
  const loader = new Three.STLLoader();
  const geometries = new Map(await Promise.all(meshFiles.map(async name=>[name,await loader.loadAsync(base + name)])));
  const materials = new Map();
  const root = new Three.Group();
  root.rotation.x = -Math.PI / 2;
  const {binding,samples} = recording;
  const drives = [];
  for (const arm of binding.arms) {
    const parts = new Map();
    const mount = new Three.Group();
    mount.position.fromArray(arm.base);
    const [w,x,y,z] = arm.wxyz;
    mount.quaternion.set(x,y,z,w);
    root.add(mount);
    for (const link of links) {
      const part = new Three.Group();
      parts.set(link.getAttribute('name'),part);
      for (const visual of link.querySelectorAll(':scope > visual')) {
        const mesh = visual.querySelector('mesh');
        const rgba = numbers(visual.querySelector('material color'),'rgba','0.7 0.7 0.7 1');
        const key = rgba.join(' ');
        if (!materials.has(key)) {
          const color = new Three.Color().setRGB(rgba[0],rgba[1],rgba[2],Three.SRGBColorSpace);
          materials.set(key,new Three.MeshStandardMaterial({color,roughness:.55,metalness:.09}));
        }
        const surface = new Three.Mesh(geometries.get(mesh.getAttribute('filename')),materials.get(key));
        surface.name = arm.name + '/' + visual.getAttribute('name');
        applyOrigin(surface,visual.querySelector('origin'));
        surface.scale.fromArray(numbers(mesh,'scale','1 1 1'));
        part.add(surface);
      }
    }
    for (const joint of joints) {
      const parent = parts.get(joint.querySelector('parent').getAttribute('link'));
      const child = parts.get(joint.querySelector('child').getAttribute('link'));
      const fixed = new Three.Group(), motion = new Three.Group();
      applyOrigin(fixed,joint.querySelector('origin'));
      parent.add(fixed); fixed.add(motion); motion.add(child);
      const name = joint.getAttribute('name');
      const axis = new Three.Vector3(...numbers(joint.querySelector('axis'),'xyz','1 0 0')).normalize();
      const jointIndex = binding.joints.indexOf(name), finger = binding.fingerJoints.indexOf(name);
      if (jointIndex >= 0) {
        drives.push({channel:arm.offset+jointIndex,apply:value=>motion.quaternion.setFromAxisAngle(axis,value)});
      } else if (finger >= 0) {
        const stroke = binding.fingerStroke * binding.fingerSigns[finger];
        drives.push({channel:arm.offset+binding.joints.length,apply:value=>motion.position.copy(axis).multiplyScalar(stroke * Math.min(1,Math.max(0,value)))});
      }
    }
    for (const part of parts.values()) if (!part.parent) mount.add(part);
  }
  const duration = samples[samples.length-1][0];
  function applyPose(seconds) {
    const t = Math.max(0,Math.min(seconds,duration));
    let i = Math.min(samples.length-2,Math.floor(t * recording.fps));
    // Float32 sample timestamps can fall just before or after an integer frame.
    if (i && t < samples[i][0]) i--;
    if (i + 2 < samples.length && t > samples[i+1][0]) i++;
    const a=samples[i], b=samples[i+1], alpha=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));
    for (const drive of drives) {
      const column = 1 + drive.channel;
      drive.apply(a[column] + (b[column] - a[column]) * alpha);
    }
  }
  applyPose(0);
  return {scene:root,recording,duration,applyPose};
}
