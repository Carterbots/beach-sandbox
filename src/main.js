const byId = id => document.getElementById(id);
const settings = { time: 14.5, wave: .4, wind: .35 };
let selected = 'castle', toastTimer;
function notice(text) {
    const toast = byId('toast');
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.hidden = true, 2200);
}
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
for (const [idx, [kind, label]] of toolList.entries()) {
    const button = document.createElement('button');
    button.className = 'tool';
    button.setAttribute('aria-pressed', kind === selected);
    button.innerHTML = `<small class="num">0${idx + 1}</small><span class="check">${icon('check')}</span><svg aria-hidden="true" class="art" viewBox="0 0 80 60">${art[kind]}</svg><span>${label}</span>`;
    button.onclick = () => {
        selected = kind;
        document.querySelectorAll('.tool').forEach(el => el.setAttribute('aria-pressed', el === button));
        soundscape.click();
    };
    byId('tools').append(button);
}
for (const [key, symbol, label, left, right, max, initial] of [['time', 'sun', '昼夜时间', '午夜', '深夜', 1439, 870], ['wave', 'wave', '海浪大小', '平静', '汹涌', 100, 40], ['wind', 'wind', '风力强度', '无风', '强风', 100, 35]]) {
    const group = document.createElement('div');
    group.className = 'slider';
    group.innerHTML = `<div class="sliderlabel"><label for="${key}">${icon(symbol)}${label}</label><output for="${key}" id="${key}Value"></output></div><input type="range" id="${key}" min="0" max="${max}" value="${initial}"><div class="ends"><span>${left}</span><span>${right}</span></div>`;
    byId('sliders').append(group);
    const range = byId(key);
    function update() {
        const value = Number(range.value);
        settings[key] = value / (key === 'time' ? 60 : 100);
        byId(key + 'Value').textContent = key === 'time' ? `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}` : value + '%';
        range.style.setProperty('--fill', 100 * value / max + '%');
        soundscape.environment(settings.wave, settings.wind);
    }
    range.oninput = update;
    update();
}
byId('sound').onclick = async () => {
    if (!soundscape.active) {
        try {
            await soundscape.start();
            soundscape.environment(settings.wave, settings.wind);
            byId('sound').setAttribute('aria-pressed', 'true');
            byId('sound').querySelector('b').textContent = '声音设置';
            soundscape.place();
        }
        catch {
            notice('当前浏览器无法开启声音');
            return;
        }
    }
    byId('audioPanel').showModal();
};
byId('closeAudio').onclick = () => byId('audioPanel').close();
byId('mute').onclick = async () => {
    await soundscape.stop();
    byId('audioPanel').close();
    byId('sound').setAttribute('aria-pressed', 'false');
    byId('sound').querySelector('b').textContent = '开启声音';
};
byId('volume').oninput = event => {
    const value = event.target.value;
    soundscape.volume(value / 100);
    byId('volValue').textContent = value + '%';
    event.target.style.setProperty('--fill', value + '%');
};
byId('volume').style.setProperty('--fill', '55%');
function launch() {
    const canvas = byId('view'), context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!context)
        throw new Error('此浏览器不支持 WebGL 2。请启用硬件加速，或使用新版浏览器打开。');
    const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .1, 320);
    scene.fog = new T.FogExp2('#bce0e4', .011);
    const controls = new T.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = .09;
    controls.enablePan = false;
    controls.minDistance = 7;
    controls.maxDistance = 42;
    controls.minPolarAngle = .29;
    controls.maxPolarAngle = Math.PI * .47;
    controls.rotateSpeed = .65;
    controls.zoomSpeed = .8;
    const skyLight = new T.HemisphereLight('#fff5df', '#e3c49c', 1.7), sunLight = new T.DirectionalLight('#fff2cf', 2.15);
    scene.add(skyLight, sunLight);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    Object.assign(sunLight.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: .1, far: 65 });
    sunLight.shadow.camera.updateProjectionMatrix();
    sunLight.shadow.bias = -.00055;
    sunLight.shadow.normalBias = .027;
    const ground = island(), water = ocean(), { sky, stars } = makeSky(scene);
    scene.add(ground, water);
    const terrain = [], custom = [], gulls = [], clouds = [];
    let seed = 206, elapsed = 0;
    const rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    function put(kind, x, z, scale = 1, angle = 0, user = false) {
        const model = modelOf(kind);
        model.position.set(x, kind === 'boat' ? .055 : landY(x, z), z);
        model.scale.setScalar(scale);
        model.rotation.y = angle;
        scene.add(model);
        const record = { kind, model, x, z, phase: rand() * tau, part: model.getObjectByName('fronds') || model.getObjectByName('fabric') };
        (user ? custom : terrain).push(record);
        return model;
    }
    for (const args of [['palm', -4.95, -.66, 1.09, -.4], ['palm', -3.45, -1.8, .88, 1.8], ['palm', -6.11, .03, .67, 2.6], ['palm', 1.5, -2.7, .69, -1.5], ['palm', 5.71, -.5, .77, 1.2], ['lighthouse', 3.57, -2.12, .94], ['castle', -1.14, .94, 1.02, -.28], ['umbrella', 2.89, 1.08, .96], ['towel', 3, 1.93, .92, -.92], ['bucket', 1.73, 1.41, .92], ['kite', .38, -1.6, .96, -.25], ['boat', 6.88, 4.27, 1.07, -.38], ['crab', -.51, 3.28, .7], ['crab', -5, 1.87, .6], ['star', -3.21, 2.7, .82], ['star', 1.35, 3.13, .6], ['shell', .62, 2.68, .84], ['shell', -4.3, 2.02, .68], ['rock', -6.05, .75, .88], ['rock', 4.72, -1.85, 1.12], ['rock', 5.38, -1.43, .66], ['rock', -3.34, -2.66, .95]])
        put(...args);
    const natural = node();
    for (const [cx, cz, rad] of [[-4.25, -1, .99], [4.4, -1.8, .82], [1.7, -2.66, .64], [-6.17, -.2, .65]]) {
        for (let idx = 0; idx < 17; idx++) {
            const x = cx + (rand() - .5) * rad * 2, z = cz + (rand() - .5) * rad * 1.5, height = landY(x, z), size = .14 + rand() * .29;
            orb(natural, ['#8eae62', '#91ba64', '#729c59', '#b4c877'][idx % 4], x, height + .04, z, size * 1.4, size * .86, size);
        }
        for (let idx = 0; idx < 23; idx++) {
            const x = cx + (rand() - .5) * rad * 2.7, z = cz + (rand() - .5) * rad * 2.1, height = landY(x, z);
            for (let tip = 0; tip < 3; tip++) {
                const angle = tip * 2 + rand(), dx = Math.cos(angle) * .15, dz = Math.sin(angle) * .15;
                facets(natural, '#92a857', [[x - .035, height - .02, z], [x + .04, height - .02, z], [x + dx, height + .13 + rand() * .24, z + dz]]);
            }
        }
    }
    for (let idx = 0; idx < 115; idx++) {
        const x = rand() * 15 - 7.5, z = rand() * 8 - 4;
        if (coast(x, z) > .92)
            continue;
        const height = landY(x, z), size = .025 + rand() * .049;
        orb(natural, idx % 4 ? '#d9b57e' : '#fff0c2', x, height + .013, z, size * 1.5, size * .57, size);
    }
    scene.add(bake(natural));
    const distant = node();
    for (const [cx, cz, width, peak] of [[-36, -46, 18, 4.6], [26, -55, 17, 4.2], [5, -72, 12, 2.8], [-51, 9, 13, 3.1], [43, 20, 10, 2.7], [8, 64, 19, 4.6]]) {
        for (let idx = 0; idx < 8; idx++) {
            const offset = (idx / 7 - .5) * width;
            orb(distant, idx % 2 ? '#68ada4' : '#82b8ab', cx + offset, -.64, cz + rand() * 1.2, width * .25, peak * (.25 + Math.sin(idx / 7 * Math.PI) * (.4 + rand() * .55)), 3.3);
        }
    }
    scene.add(bake(distant));
    for (let idx = 0; idx < 26; idx++) {
        const cloud = node(), angle = idx * tau / 26 - .53, radius = 48 + rand() * 36;
        for (let part = 0; part < 6; part++) {
            const offset = (part - 2.5) * 1.24;
            orb(cloud, part % 3 ? '#fff8e6' : '#fffdf4', offset, Math.sin(part / 5 * Math.PI) * .58, rand() * .8, 1.7 + rand() * .95, 1 + rand() * .66, 1.2 + rand(), 1);
        }
        bake(cloud);
        cloud.traverse(mesh => { mesh.castShadow = false; });
        cloud.position.set(Math.sin(angle) * radius, 4.5 + rand() * 9, Math.cos(angle) * radius);
        cloud.scale.setScalar(.62 + rand() * .68);
        cloud.rotation.y = angle;
        scene.add(cloud);
        clouds.push({ cloud, x: cloud.position.x, phase: rand() * tau });
    }
    for (let idx = 0; idx < 8; idx++) {
        const bird = node(), wings = [];
        for (const side of [-1, 1]) {
            const wing = node();
            facets(wing, '#fff9db', [[0, 0, .1], [side * .44, .142, 0], [side * .48, .13, -.15], [0, 0, .1], [side * .48, .13, -.15], [0, 0, -.1]]);
            facets(wing, '#567986', [[side * .44, .142, 0], [side * .81, .045, -.18], [side * .48, .13, -.15]]);
            bird.add(bake(wing));
            wings.push(wing);
        }
        orb(bird, '#fffae7', 0, .014, 0, .1, .068, .22);
        scene.add(bird);
        gulls.push({ bird, wings, phase: idx * .94, radius: 4 + rand() * 4 });
    }
    const beam = new T.Mesh(new T.ConeGeometry(1.06, 7.4, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffdc90, transparent: true, opacity: .11, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    const beacon = node();
    beacon.position.set(3.57, landY(3.57, -2.12) + 3.98 * .94, -2.12);
    beam.rotation.z = Math.PI / 2;
    beam.position.x = 3.7;
    beacon.add(beam);
    const lamp = new T.Mesh(new T.SphereGeometry(.325, 12, 8), new T.MeshBasicMaterial({ color: 0xffeba6 }));
    beacon.add(lamp);
    scene.add(beacon);
    function resetView() {
        controls.target.set(0, 2.32, 0);
        camera.position.set(.75, 6.65, 20.4);
        controls.update();
    }
    function resize() {
        const width = canvas.clientWidth, height = canvas.clientHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(10.2, 22 / camera.aspect) / 41.7));
        camera.updateProjectionMatrix();
    }
    resize();
    resetView();
    new ResizeObserver(resize).observe(canvas);
    byId('home').onclick = resetView;
    function zoom(factor) {
        const delta = camera.position.clone().sub(controls.target);
        delta.setLength(T.MathUtils.clamp(delta.length() * factor, controls.minDistance, controls.maxDistance));
        camera.position.copy(controls.target).add(delta);
        controls.update();
    }
    byId('near').onclick = () => zoom(.83);
    byId('far').onclick = () => zoom(1.2);
    const updateCount = () => { byId('count').textContent = String(custom.length).padStart(2, '0'); };
    byId('random').onclick = () => {
        if (custom.length > 114) {
            notice('岛上已很热闹，请先清空一些物件');
            return;
        }
        for (const [kind] of toolList) {
            const angle = rand() * tau, radius = kind === 'boat' ? 1.24 + rand() * .28 : .18 + rand() * .56;
            put(kind, Math.cos(angle) * 7.9 * radius, Math.sin(angle) * 4.5 * radius, .69 + rand() * .24, rand() * tau, true);
        }
        updateCount();
        soundscape.place();
        notice('已随机布置 6 件物件');
    };
    byId('clear').onclick = () => {
        if (!custom.length) {
            notice('还没有自行放置的物件');
            return;
        }
        for (const { model } of custom)
            scene.remove(model);
        custom.length = 0;
        updateCount();
        soundscape.click();
        notice('已清空自建物件，原有岛景保留');
    };
    const caster = new T.Raycaster(), seaPlane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
    function placeAt(event) {
        const rect = canvas.getBoundingClientRect();
        caster.setFromCamera(new T.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2), camera);
        const land = caster.intersectObject(ground)[0];
        let point = land && land.point.y > .07 ? land.point : null;
        const onLand = !!point;
        if (!point && caster.ray.intersectPlane(seaPlane, hit))
            point = hit;
        if (!point || point.length() > 30) {
            notice('请点按小岛或附近的海面');
            return;
        }
        if ((selected === 'boat') === onLand) {
            notice(selected === 'boat' ? '请轻点海面放置小船' : '请轻点沙滩放置这个物件');
            return;
        }
        if (custom.length >= 120) {
            notice('已达 120 件，请先清空再布置');
            return;
        }
        put(selected, point.x, point.z, .75 + rand() * .14, (rand() - .5) * 1.2, true);
        updateCount();
        soundscape.place();
        notice('已放置 · ' + toolList.find(entry => entry[0] === selected)[1]);
    }
    const pointers = new Set();
    let tap = null;
    canvas.addEventListener('pointerdown', event => {
        pointers.add(event.pointerId);
        tap = pointers.size === 1 && event.button === 0 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
    });
    canvas.addEventListener('pointermove', event => { if (tap && tap.id === event.pointerId && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 7)
        tap = null; });
    canvas.addEventListener('pointerup', event => {
        pointers.delete(event.pointerId);
        if (tap && event.pointerId === tap.id && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) <= 7)
            placeAt(event);
        tap = null;
    });
    canvas.addEventListener('pointercancel', event => {
        tap = null;
        pointers.delete(event.pointerId);
    });
    const direction = new T.Vector3(), sunTint = new T.Color(), nightTint = new T.Color('#354b6e'), dayTint = new T.Color('#bce0e4');
    let lastTime = -1;
    function lighting() {
        const angle = (settings.time - 6) / 24 * tau, elevation = Math.sin(angle), day = T.MathUtils.smoothstep(elevation, -.19, .32), dusk = (1 - T.MathUtils.smoothstep(Math.abs(elevation), .015, .42)) * day;
        direction.set(Math.cos(angle) * .9, elevation, -.65).normalize();
        sky.material.uniforms.day.value = water.material.uniforms.day.value = day;
        sky.material.uniforms.dusk.value = water.material.uniforms.dusk.value = dusk;
        sky.material.uniforms.sunDir.value.copy(direction);
        water.material.uniforms.sunDir.value.copy(direction);
        sunLight.position.copy(direction).multiplyScalar(22);
        sunLight.intensity = .14 + day * 1.86;
        sunLight.color.copy(sunTint.set('#fff2d3').lerp(new T.Color('#ffaf79'), dusk));
        skyLight.intensity = .53 + day * 1.1;
        skyLight.color.set(day > .5 ? '#fff8e9' : '#93b7e4');
        scene.fog.color.copy(nightTint).lerp(dayTint, day);
        stars.material.opacity = 1 - day;
        stars.visible = day < .99;
        beacon.visible = day < .65;
        beam.material.opacity = .13 * (1 - day);
    }
    function animateEntry(record) {
        const { kind, model, phase, part } = record;
        if (kind === 'palm') {
            part.rotation.z = Math.sin(elapsed * (.85 + settings.wind) + phase) * (.012 + .098 * settings.wind);
            part.rotation.x = Math.cos(elapsed * .9 + phase) * settings.wind * .059;
        }
        else if (kind === 'boat') {
            model.position.y = .09 + Math.sin(elapsed * 1.7 + phase) * (.04 + settings.wave * .12);
            model.rotation.z = Math.sin(elapsed * 1.2 + phase) * (.025 + settings.wave * .08);
            model.rotation.x = Math.cos(elapsed * 1.6 + phase) * .055;
        }
        else if (kind === 'crab') {
            model.position.x = record.x + Math.sin(elapsed * .61 + phase) * .32;
            model.position.y = landY(model.position.x, record.z) + Math.abs(Math.sin(elapsed * 7 + phase)) * .017;
        }
        else if (kind === 'kite') {
            part.rotation.z = Math.sin(elapsed * (1 + settings.wind) + phase) * (.07 + settings.wind * .26);
            part.rotation.y = Math.cos(elapsed * 1.1 + phase) * settings.wind * .34;
        }
    }
    let previous = performance.now();
    renderer.setAnimationLoop(now => {
        const delta = Math.min(.07, (now - previous) / 1000);
        previous = now;
        elapsed += Math.max(delta, 0);
        if (lastTime !== settings.time) {
            lighting();
            lastTime = settings.time;
        }
        controls.update();
        const uniforms = water.material.uniforms;
        uniforms.clock.value = elapsed;
        uniforms.swell.value = settings.wave;
        uniforms.wind.value = settings.wind;
        terrain.forEach(animateEntry);
        custom.forEach(animateEntry);
        beacon.rotation.y = elapsed * .65;
        for (const item of clouds)
            item.cloud.position.x = item.x + Math.sin(elapsed * (.012 + .018 * settings.wind) + item.phase) * 3.4;
        for (const { bird, wings, phase, radius } of gulls) {
            const angle = phase + elapsed * .18;
            bird.position.set(Math.cos(angle) * radius, 3.9 + phase * .23 + Math.sin(angle * 2) * .39, -5.5 + Math.sin(angle) * 2.9);
            bird.rotation.y = Math.atan2(-Math.sin(angle) * radius, Math.cos(angle) * 2.9);
            bird.rotation.z = Math.sin(angle) * .15;
            const flap = .13 + Math.sin(elapsed * 3.8 + phase) * .23;
            wings[0].rotation.z = -flap;
            wings[1].rotation.z = flap;
        }
        byId('needle').setAttribute('transform', `rotate(${-controls.getAzimuthalAngle() * 180 / Math.PI} 16 16)`);
        renderer.render(scene, camera);
    });
}
try {
    launch();
}
catch (error) {
    console.error(error);
    byId('failure').textContent = '海岛场景未能启动。请使用支持 WebGL 2 的新版浏览器，并开启硬件加速。';
    byId('failure').hidden = false;
}
