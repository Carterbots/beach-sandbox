const glyphs = {
    brand: '<path d="M2 15q4-4 8-1t7 0q3-2 5-1M2 19q4-3 8 0t7 0q3-2 5-1M6 11a5 5 0 0 1 10 0M11 2v2M3 5l2 2m14-2-2 2"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
    sliders: '<path d="M3 6h8m5 0h5M3 12h3m5 0h10M3 18h10m5 0h3"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    tools: '<path d="m4 9 8-5 8 5v10H4zM4 9l8 5 8-5M12 14v6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    wave: '<path d="M2 8q3 3 6 0t6 0 7 0M2 13q3 3 6 0t6 0 7 0M2 18q3 3 6 0t6 0 7 0"/>',
    wind: '<path d="M3 9h12a3 3 0 1 0-3-3M2 13h17a2.5 2.5 0 1 0-2-4M4 17h9a2.5 2.5 0 1 1-2 3"/>',
    shuffle: '<path d="M3 6h3c5 0 6 12 11 12h4m-4-4 4 4-4 3M3 18h3q2 0 4-4m4-5q2-3 4-3h3m-4-3 4 3-4 3"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 5v4"/>',
    focus: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="3"/>', check: '<path d="m4 12 5 5L20 6"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[key]}</svg>`;
const art = {
    castle: `<path fill="#a87550" d="m8 47 44-7 20 10-44 8z"/><path fill="#e6b575" d="M20 31h37v18l-35 5z"/><path fill="#f4d293" d="M11 30h15l2 22-18-3zm39-3h15l3 21-18 4zM28 18l17-2 2 31-20 3z"/><path fill="#b68454" d="m39 20 6-4 2 31-8 2zM21 33l5-3 2 22-6-2zm38-3 6-3 3 21-8 2z"/><path fill="#efc587" d="M10 26h4v4h3v-5h4v4h3v-5h4v9l-18 2zm17-12h5v5h3v-6h4v4h3v-6h4v10l-19 3zm22 10h5v4h3v-5h4v4h3v-6h3v10l-18 3z"/><path fill="#745644" d="M32 50v-7q4-9 8-2v8z"/><path stroke="#cfac78" stroke-width="2" d="M36 15V2"/><path fill="#fb8469" d="m37 2 13 3-13 4z"/>`,
    palm: `<ellipse cx="39" cy="51" rx="22" ry="4" fill="#ab915e"/><path fill="#bc8254" d="m26 51 9-18 4-17 4-1-1 19-7 18z"/><path fill="#e9b383" d="m28 46 9-2-2 5-8 2zm6-13 7-1-1 4-8 2zm3-9 5-1-1 4-5 1z"/><path fill="#58bc86" d="M41 17Q19-3 8 22l12-4-1 3 12-5zM41 16Q46-1 63 8l-7 1 3 2-11 1z"/><path fill="#82d79b" d="M41 16Q21 4 17 38l8-9-1 4 7-13 1 3zM41 16q24-10 30 15l-10-8 1 4-10-8 1 3z"/><path fill="#389d77" d="M41 16q-1-14-15-13l6 5-3-1zM41 16q19 1 12 25l-4-10-1 3-3-13z"/><g fill="#b07d4f"><circle cx="39" cy="18" r="3"/><circle cx="44" cy="20" r="3"/></g>`,
    shell: `<path fill="#ad6565" d="M14 31Q5 19 20 18q-1-10 11-8 4-10 13-4 9-3 13 7 13-2 12 11 9 5 1 13L45 49l-2 4-13-2 1-6z"/><path fill="#ffb3a0" d="M14 29Q6 17 21 16q0-10 12-8 4-9 13-3 9-2 12 8 12-1 11 10 8 5 0 12L40 47l-8-3z"/><path fill="#df8a80" d="m16 22 19 20-12-24zm14-10 8 30-3-31zm15-4-4 34 9-31zm12 8-13 27 18-24zm11 8-23 20 24-14z"/><path fill="#ffd0b7" d="m32 43 10 2 2 5-14-1z"/>`,
    crab: `<g stroke="#f49672" stroke-width="3" fill="none" stroke-linecap="round"><path d="m28 34-12-3-6 5m19 1-14 3-4 6m19-7-11 7-2 5m35-17 12-3 7 4m-20 2 14 4 4 5m-20-6 10 7 2 5M29 30 18 24l-3-7m34 13 12-8 2-6"/></g><path fill="#f58b70" d="M21 33q2-13 19-13t20 13q-3 11-20 12T21 33M19 24C7 24 4 15 9 8l5 9 5-11q7 9 0 18M60 22q-7-7-1-17l4 10 6-8q5 10-9 15"/><path fill="#ffc397" d="m24 29 10-5 11-1 7 4-15-1z"/><g fill="#28333b"><circle cx="33" cy="20" r="3"/><circle cx="46" cy="20" r="3"/></g>`,
    boat: `<path fill="#438ba2" d="m8 47 45-9 20 6-43 10z"/><path fill="#c58a5b" d="m8 41 50-7 12 4-15 9-33 4z"/><path fill="#ffe4b4" d="m8 41 50-8 12 5-48 8z"/><path fill="#9e6654" d="m18 41 38-6 6 2-39 7z"/><path stroke="#f4c696" stroke-width="2.4" d="M40 41V3"/><path fill="#ef8a6d" d="M37 6 14 37l23-4z"/><path fill="#ffb095" d="m37 6-4 26-19 5z"/><path fill="#ffe4b0" d="m43 10 19 22-19 2z"/><path fill="#62c9b2" d="m41 2 12 3-12 4z"/>`,
    kite: `<path fill="none" stroke="#ffdb99" stroke-width="1.5" d="M43 34Q52 52 31 45T12 53"/><path fill="#e9ac73" d="m21 47-5-5 1 9zm12-2 5-5 1 9z"/><path fill="#ed8c75" d="M24 12 50 2l12 19-19 19z"/><path fill="#ffd9a2" d="m24 12 21 7 5-17z"/><path fill="#56bba9" d="m45 19 17 2-19 19z"/><path fill="#8bddc5" d="m45 19 5-17 12 19z"/><path stroke="#f8e2bd" fill="none" d="m24 12 38 9M50 2l-7 38"/>`
};
const toolList = [['castle', '堆沙堡'], ['palm', '种椰树'], ['shell', '放贝壳'], ['crab', '招螃蟹'], ['boat', '放小船'], ['kite', '放风筝']];
