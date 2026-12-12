const shoreFormula = `float coast(vec2 p){vec2 q=p/vec2(7.9,4.5);float a=atan(q.y,q.x);return length(q)/(1.+.074*sin(3.*a+.4)+.035*cos(5.*a-.7)+.026*sin(8.*a));}`;
function coast(x, z) {
    const angle = Math.atan2(z / 4.5, x / 7.9);
    return Math.hypot(x / 7.9, z / 4.5) / (1 + .074 * Math.sin(3 * angle + .4) + .035 * Math.cos(5 * angle - .7) + .026 * Math.sin(8 * angle));
}
function landY(x, z) {
    const radius = coast(x, z);
    const rise = Math.max(0, 1 - radius);
    return Math.min(.85, rise * 2.9) + rise * (.15 + .16 * Math.sin(x * 1.1) * Math.cos(z)) + .48 * Math.exp(-((x - 4) ** 2 + (z + 2) ** 2) / 2) * Math.min(1, rise * 8) + Math.min(0, 1 - radius) * 3.8;
}
function island() {
    const geom = new T.PlaneGeometry(20, 12, 85, 53);
    geom.rotateX(-Math.PI / 2);
    const attr = geom.attributes.position, colors = [];
    let seed = 71;
    const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    for (let idx = 0; idx < attr.count; idx++) {
        const x = attr.getX(idx) + (random() - .5) * .14, z = attr.getZ(idx) + (random() - .5) * .14, height = landY(x, z);
        attr.setXYZ(idx, x, height, z);
        const shade = new T.Color('#ffda94').lerp(new T.Color('#ddb177'), Math.max(0, Math.min(1, (.51 - height) * 1.6)));
        shade.multiplyScalar(.967 + .045 * random() + .018 * Math.sin(x * 1.3 + z * .8));
        colors.push(shade.r, shade.g, shade.b);
    }
    geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    const mesh = new T.Mesh(geom, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
    mesh.receiveShadow = true;
    return mesh;
}
function ocean() {
    const geom = new T.PlaneGeometry(230, 230, 190, 150);
    geom.rotateX(-Math.PI / 2);
    const uniforms = { clock: { value: 0 }, swell: { value: .4 }, wind: { value: .35 }, day: { value: 1 }, dusk: { value: 0 }, sunDir: { value: new T.Vector3(-.4, .7, -.5) } };
    const material = new T.ShaderMaterial({ uniforms, glslVersion: T.GLSL3, transparent: true, depthWrite: false, vertexShader: `
    uniform float clock,swell,wind;out vec3 world;out float crest;
    void main(){vec3 p=position;float t=clock*(.8+wind*.4);crest=sin(p.x*.8+p.z*1.9-t*1.7)*.53+sin(p.x*1.45-p.z*1.1+t*1.3)*.25+sin(p.z*3.3+p.x*.6-t*2.)*.22;p.y+=crest*(.038+swell*.14);world=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `precision highp float;uniform float clock,swell,wind,day,dusk;uniform vec3 sunDir;in vec3 world;in float crest;out vec4 waterColor;
    ${shoreFormula}
    float hash(vec2 id){return fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453);}
    float flecks(vec2 p){vec2 grid=p*vec2(1.1,2.7);vec2 id=floor(grid);float h=hash(id);vec2 local=fract(grid)-.5;local.y+=sin(grid.x*3.+h*6.)*.075+.13*sin(clock+6.*h);local.x+=.08*sin(clock*.8+h*9.);return (1.-smoothstep(.72,1.,length(local/vec2(.12+.24*h,.05+.046*h))))*smoothstep(.36,.8,h)*(.38+.62*pow(.5+.5*sin(clock*1.5+h*35.),2.));}
    void main(){vec2 p=world.xz;float r=coast(p);float depth=smoothstep(.94,2.85,r);float farSea=smoothstep(10.,82.,length(p));float undulate=sin(p.x*.73+p.y*.52+sin(p.y*.8)+clock*.24);
    vec3 col=mix(vec3(.18,.80,.69),vec3(.035,.60,.69),clamp(depth*.86+crest*.074+undulate*.048,0.,1.));col=mix(col,vec3(.43,.79,.84),farSea);col+=crest*.023;
    float ripple=r+sin(p.x*3.4+p.y*2.6+clock*.8)*.008+sin(p.y*6.-clock)*.005;
    float ring=abs(fract((ripple-1.)*10.-clock*(.16+swell*.12))-.5);float foam=(1.-smoothstep(.055,.19,ring))*(1.-smoothstep(.99,1.38,r))*(.74+.26*sin(p.x*1.7-p.y*.7));float edge=(1.-smoothstep(.008,.033,abs(ripple-1.-.015*sin(clock*1.3))))*.87;
    col=mix(col,vec3(.92,.99,.91),max(edge,foam));float f=flecks(p+vec2(clock*.06,0.));vec3 normal=normalize(vec3(.065*cos(p.x*2.+clock),1.,.12*sin(p.y*2.7-clock)));
    float glint=pow(max(0.,dot(reflect(-sunDir,normal),normalize(cameraPosition-world))),15.);col+=vec3(.43,.46,.35)*f*(.63+glint*.8+swell*.26)*(1.-farSea);
    col=mix(vec3(.045,.15,.24)+col*.17,col,day);col+=vec3(.13,.054,.016)*dusk;waterColor=vec4(col,mix(.66,.99,smoothstep(.97,1.23,r)));}` });
    const mesh = new T.Mesh(geom, material);
    mesh.renderOrder = 1;
    return mesh;
}
function makeSky(scene) {
    const sky = new T.Mesh(new T.SphereGeometry(190, 36, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { day: { value: 1 }, dusk: { value: 0 }, sunDir: { value: new T.Vector3() } }, vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 dir;uniform vec3 sunDir;uniform float day,dusk;void main(){vec3 d=normalize(dir);float h=smoothstep(-.03,.51,d.y);vec3 color=mix(vec3(.74,.90,.91),vec3(.33,.70,.89),pow(h,.7));color=mix(mix(vec3(.13,.21,.31),vec3(.035,.067,.15),h),color,day);color=mix(color,vec3(.99,.62,.41),dusk*(1.-h)*.6);float dotSun=dot(d,sunDir);color+=vec3(.38,.27,.12)*pow(max(0.,dotSun),100.)*day;color=mix(color,vec3(1.,.94,.73),smoothstep(.9988,.9992,dotSun)*day);gl_FragColor=vec4(color,1.);}` }));
    scene.add(sky);
    const positions = [];
    for (let idx = 0; idx < 550; idx++) {
        const angle = idx * 2.39996, y = .035 + .96 * ((idx * 113) % 551) / 551, radius = Math.sqrt(1 - y * y);
        positions.push(145 * radius * Math.cos(angle), 145 * y, 145 * radius * Math.sin(angle));
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    const stars = new T.Points(geom, new T.PointsMaterial({ color: 0xfff3d5, size: .23, transparent: true, depthWrite: false }));
    scene.add(stars);
    return { sky, stars };
}
