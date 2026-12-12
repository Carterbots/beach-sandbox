const T = THREE;
const tau = Math.PI * 2;
const materials = new Map();
const matte = color => {
    if (!materials.has(color))
        materials.set(color, new T.MeshStandardMaterial({ color, roughness: 1, flatShading: true, side: T.DoubleSide }));
    return materials.get(color);
};
const bakedMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide });
const node = () => new T.Group();
function solid(parent, geometry, color, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geometry, matte(color));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
}
function box(parent, color, x, y, z, width, height, depth) { return solid(parent, new T.BoxGeometry(width, height, depth), color, x, y, z); }
function tube(parent, color, x, y, z, top, bottom, height, sides = 10) { return solid(parent, new T.CylinderGeometry(top, bottom, height, sides), color, x, y, z); }
function orb(parent, color, x, y, z, width, height, depth, detail = 0) {
    const mesh = solid(parent, new T.IcosahedronGeometry(1, detail), color, x, y, z);
    mesh.scale.set(width, height, depth);
    return mesh;
}
function bar(parent, color, start, end, radius, tip = radius, sides = 7) {
    const from = new T.Vector3(...start), to = new T.Vector3(...end), delta = to.clone().sub(from);
    const mesh = tube(parent, color, 0, 0, 0, tip, radius, delta.length(), sides);
    mesh.position.copy(from.add(to).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return mesh;
}
function facets(parent, color, values) {
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(values.flat(2), 3));
    geom.computeVertexNormals();
    return solid(parent, geom, color);
}
function bake(group) {
    group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert(), positions = [], colors = [];
    group.traverse(mesh => {
        if (!mesh.isMesh)
            return;
        const base = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        base.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
        const coords = base.attributes.position.array;
        for (const value of coords)
            positions.push(value);
        const tone = mesh.material.color;
        for (let idx = 0; idx < coords.length; idx += 3)
            colors.push(tone.r, tone.g, tone.b);
        base.dispose();
        mesh.geometry.dispose();
    });
    group.clear();
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    const mesh = new T.Mesh(geom, bakedMat);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return group;
}
const factories = {
    palm() {
        const plant = node(), crown = node();
        let lower = [0, 0, 0];
        for (let idx = 1; idx <= 11; idx++) {
            const frac = idx / 11, upper = [.62 * frac * frac, 3.65 * frac, .16 * Math.sin(frac * 3)];
            bar(plant, idx % 3 === 0 ? '#af7c52' : '#c09161', lower, upper, .23 - .09 * frac, .21 - .09 * frac, 8);
            lower = upper;
        }
        bake(plant);
        for (let idx = 0; idx < 13; idx++) {
            const angle = idx * 2.4, short = idx > 8, len = short ? 1.7 : 2.28 + (idx % 3) * .13, rise = short ? 1.2 : .83, drop = short ? .58 : 1.75;
            const point = (along, side, fold = 0) => [Math.cos(angle) * len * along - Math.sin(angle) * side, rise * Math.sin(along * Math.PI * .83) - drop * along * along + fold, Math.sin(angle) * len * along + Math.cos(angle) * side];
            for (let seg = 0; seg < 9; seg++) {
                const first = seg / 9, last = (seg + 1) / 9, width = .32 * Math.pow(Math.sin(Math.PI * (first + .055)), .66) * (short ? .83 : 1);
                for (const sign of [-1, 1]) {
                    const outer = point(Math.min(1, last + .065), width * sign, -.14), outerBase = point(first + .035, width * sign * .77, -.09);
                    facets(crown, (sign < 0 ? ['#409756', '#51a755', '#358959'] : ['#78b953', '#8bc657', '#64ac50'])[idx % 3], [point(first, 0), outerBase, outer, point(first, 0), outer, point(last, 0)]);
                }
            }
        }
        for (let idx = 0; idx < 4; idx++)
            orb(crown, '#95623b', Math.cos(idx * 2) * .22, -.15, Math.sin(idx * 2) * .22, .2, .24, .19);
        bake(crown);
        crown.name = 'fronds';
        crown.position.set(...lower);
        plant.add(crown);
        return plant;
    },
    castle() {
        const model = node();
        box(model, '#e0a564', 0, .38, 0, 1.8, .76, 1.22);
        box(model, '#efbf7f', 0, .86, -.1, 1.12, .56, .82);
        function tower(x, z, size, height) {
            tube(model, '#edbf81', x, height / 2, z, size * .86, size, height, 10);
            tube(model, '#f5cd91', x, height, z, size, size * .88, .18, 10);
            for (let idx = 0; idx < 7; idx++) {
                const angle = idx * tau / 7;
                box(model, '#f1c58a', x + Math.cos(angle) * size * .82, height + .15, z + Math.sin(angle) * size * .82, size * .54, .23, size * .45).rotation.y = -angle;
            }
        }
        for (const side of [-1, 1])
            for (const back of [-1, 1])
                tower(side * .87, back * .51, .28, back < 0 ? 1.3 : .92);
        tower(0, -.14, .34, 1.57);
        bar(model, '#916844', [0, 1.64, -.14], [0, 2.42, -.14], .027);
        facets(model, '#f27658', [[0, 2.42, -.14], [.57, 2.31, -.12], [0, 2.17, -.14]]);
        box(model, '#9e7048', 0, .2, .615, .36, .4, .02);
        orb(model, '#9e7048', 0, .39, .62, .18, .19, .018, 1);
        return bake(model);
    },
    shell() {
        const model = node();
        for (let idx = 0; idx < 11; idx++) {
            const angle = (idx - 5) * .202;
            const rib = orb(model, idx % 2 ? '#f4ad94' : '#ffd0b0', Math.sin(angle) * .24, .077, -Math.cos(angle) * .24, .106, .105, .33, 1);
            rib.rotation.y = -angle;
        }
        orb(model, '#e69382', 0, .06, .05, .17, .08, .12);
        return bake(model);
    },
    crab() {
        const model = node();
        orb(model, '#f37451', 0, .22, 0, .42, .19, .27, 1);
        for (const side of [-1, 1]) {
            for (let idx = 0; idx < 3; idx++) {
                const root = [side * .27, .18, (idx - 1) * .14], knee = [side * (.49 + .05 * (idx % 2)), .19, (idx - 1) * .24];
                bar(model, '#ed7653', root, knee, .045);
                bar(model, '#e47b56', knee, [side * .6, .03, (idx - 1) * .27], .045, .025);
            }
            bar(model, '#e4875c', [side * .29, .2, .13], [side * .52, .29, .32], .065);
            orb(model, '#ff8762', side * .54, .34, .36, .16, .14, .135);
            orb(model, '#ff9b72', side * .59, .43, .38, .061, .11, .07);
            orb(model, '#ff9b72', side * .48, .42, .38, .045, .09, .06);
            bar(model, '#db714f', [side * .15, .32, .14], [side * .16, .44, .18], .04);
            orb(model, '#303a3d', side * .16, .45, .18, .05, .05, .05);
        }
        return bake(model);
    },
    boat() {
        const model = node();
        const rim = [[-1.3, .39, 0], [-.84, .3, -.42], [.65, .3, -.44], [1.35, .49, 0], [.65, .3, .44], [-.84, .3, .42]];
        for (let idx = 0; idx < 6; idx++) {
            const first = rim[idx], last = rim[(idx + 1) % 6], low = point => [point[0] * .8, -.08, point[2] * .65];
            facets(model, '#b96045', [first, last, low(last), first, low(last), low(first)]);
            facets(model, '#eebc7b', [first, last, [0, .22, 0]]);
            bar(model, '#fff0c9', first, last, .037);
        }
        bar(model, '#936842', [-.1, .25, 0], [-.1, 2.76, 0], .045, .026);
        facets(model, '#f38867', [[-.17, 2.6, 0], [-1.1, .66, .01], [-.17, .62, .12]]);
        facets(model, '#fff0ce', [[0, 2.38, 0], [0, .63, .12], [1.04, .73, .01]]);
        facets(model, '#51bda7', [[-.1, 2.75, 0], [.42, 2.63, 0], [-.1, 2.52, 0]]);
        return bake(model);
    },
    kite() {
        const model = node();
        bar(model, '#b38a63', [0, 0, 0], [0, .6, 0], .04);
        bake(model);
        const fabric = node(), left = [-.62, 0, 0], right = [.62, 0, 0], top = [0, .62, 0], bottom = [0, -.9, 0], mid = [0, .02, .12];
        for (const [tone, first, last] of [['#f68b67', left, top], ['#ffd278', top, right], ['#63c8ad', right, bottom], ['#ffe0a1', bottom, left]])
            facets(fabric, tone, [first, last, mid]);
        let previous = bottom;
        for (let idx = 1; idx <= 6; idx++) {
            const end = [Math.sin(idx * .88) * .24, -.9 - idx * .16, .03 * idx];
            bar(fabric, '#d8b37a', previous, end, .016);
            if (idx % 2 === 0)
                facets(fabric, '#ef9376', [[end[0] - .15, end[1] + .1, end[2]], end, [end[0] - .12, end[1] - .1, end[2]], [end[0] + .15, end[1] + .1, end[2]], end, [end[0] + .12, end[1] - .1, end[2]]]);
            previous = end;
        }
        bake(fabric);
        fabric.name = 'fabric';
        model.add(fabric);
        fabric.position.set(.72, 3.85, 0);
        const tether = node();
        bar(tether, '#e6dbbb', [0, .55, 0], [.72, 3.86, .1], .012);
        bake(tether);
        model.add(tether);
        return model;
    },
    lighthouse() {
        const model = node();
        tube(model, '#c9b598', 0, .12, 0, .82, .91, .24, 12);
        for (let idx = 0; idx < 5; idx++)
            tube(model, idx % 2 ? '#de725d' : '#f9e4bf', 0, .6 + idx * .65, 0, .61 - (idx + 1) * .052, .61 - idx * .052, .65, 12);
        box(model, '#567477', 0, .56, .56, .27, .52, .04);
        for (let idx = 1; idx < 4; idx++)
            box(model, '#4b727b', 0, .68 + idx * .66, .61 - idx * .052, .13, .23, .035);
        tube(model, '#436b72', 0, 3.61, 0, .64, .55, .16, 12);
        tube(model, '#ffc778', 0, 3.98, 0, .34, .34, .62, 8);
        for (let idx = 0; idx < 8; idx++) {
            const angle = idx * tau / 8;
            tube(model, '#46666a', Math.cos(angle) * .36, 3.98, Math.sin(angle) * .36, .026, .026, .65, 5);
            tube(model, '#526a66', Math.cos(angle) * .56, 3.79, Math.sin(angle) * .56, .022, .022, .3, 5);
            bar(model, '#526a66', [Math.cos(angle) * .56, 3.92, Math.sin(angle) * .56], [Math.cos(angle + tau / 8) * .56, 3.92, Math.sin(angle + tau / 8) * .56], .018);
        }
        tube(model, '#b65f51', 0, 4.48, 0, .03, .57, .37, 8);
        orb(model, '#575756', 0, 4.7, 0, .064, .1, .064);
        return bake(model);
    },
    umbrella() {
        const model = node();
        bar(model, '#bf8b5c', [0, 0, 0], [0, 1.94, 0], .045);
        for (let idx = 0; idx < 10; idx++) {
            const angle = idx * tau / 10, end = angle + tau / 10;
            const point = (theta, radius, height) => [Math.cos(theta) * radius, height, Math.sin(theta) * radius];
            const edge = [point(angle, 1.06, 1.55), point((angle + end) / 2, 1.13, 1.45), point(end, 1.06, 1.55)];
            facets(model, idx % 2 ? '#fff0c7' : '#f27b61', [[0, 2.04, 0], edge[0], edge[1], [0, 2.04, 0], edge[1], edge[2]]);
        }
        return bake(model);
    },
    towel() {
        const model = node();
        box(model, '#5bbcae', 0, .024, 0, .78, .045, 1.55);
        for (const pos of [-.63, -.52, .52, .63])
            box(model, '#fff0d2', 0, .05, pos, .78, .015, .055);
        return bake(model);
    },
    bucket() {
        const model = node();
        tube(model, '#e58e56', 0, .19, 0, .23, .16, .38);
        tube(model, '#ffd299', 0, .39, 0, .25, .24, .05);
        tube(model, '#b68158', 0, .42, 0, .2, .2, .01);
        for (let idx = 0; idx < 8; idx++) {
            const angle = idx * Math.PI / 8, end = (idx + 1) * Math.PI / 8;
            bar(model, '#6b9192', [Math.cos(angle) * .22, .35 + Math.sin(angle) * .25, 0], [Math.cos(end) * .22, .35 + Math.sin(end) * .25, 0], .022);
        }
        return bake(model);
    },
    rock() {
        const model = node();
        orb(model, '#849690', 0, .22, 0, .65, .52, .49);
        orb(model, '#a6aaa0', .51, .14, .1, .38, .31, .32);
        return bake(model);
    },
    star() {
        const model = node();
        for (let idx = 0; idx < 5; idx++) {
            const angle = idx * tau / 5;
            facets(model, '#ed9167', [[0, .13, 0], [Math.cos(angle - .55) * .14, .03, Math.sin(angle - .55) * .14], [Math.cos(angle) * .45, .025, Math.sin(angle) * .45], [0, .13, 0], [Math.cos(angle) * .45, .025, Math.sin(angle) * .45], [Math.cos(angle + .55) * .14, .03, Math.sin(angle + .55) * .14]]);
        }
        return bake(model);
    }
};
const prototypes = new Map();
function modelOf(kind) {
    if (!prototypes.has(kind))
        prototypes.set(kind, factories[kind]());
    return prototypes.get(kind).clone(true);
}
