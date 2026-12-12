const soundscape = (() => {
    let context, master, surf, air, timer, enabled = false, level = .55;
    function setup() {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        const buffer = context.createBuffer(1, context.sampleRate * 6, context.sampleRate), data = buffer.getChannelData(0);
        let previous = 0;
        for (let idx = 0; idx < data.length; idx++) {
            previous = (previous + (Math.random() * 2 - 1) * .22) / 1.15;
            data[idx] = previous;
        }
        function breeze(freq, speed, base, amplitude, type) {
            const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain(), lfo = context.createOscillator(), motion = context.createGain();
            source.buffer = buffer;
            source.loop = true;
            filter.type = type;
            filter.frequency.value = freq;
            filter.Q.value = .54;
            gain.gain.value = base;
            lfo.frequency.value = speed;
            motion.gain.value = amplitude;
            lfo.connect(motion).connect(gain.gain);
            source.connect(filter).connect(gain).connect(master);
            source.start(0, Math.random() * 3);
            lfo.start();
            return filter;
        }
        surf = breeze(1250, .115, .42, .32, 'lowpass');
        air = breeze(650, .064, .16, .105, 'bandpass');
        timer = setInterval(() => {
            if (enabled && context.state === 'running') {
                tone(1280, 2140, .21, .05, 'sine');
                tone(1920, 1120, .39, .042, 'sine', .21);
            }
        }, 10500);
    }
    function tone(from, to, duration, volume, type, delay = 0) {
        if (!enabled)
            return;
        const now = context.currentTime + delay, osc = context.createOscillator(), env = context.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(from, now);
        osc.frequency.exponentialRampToValueAtTime(to, now + duration);
        env.gain.setValueAtTime(.0001, now);
        env.gain.exponentialRampToValueAtTime(volume, now + .025);
        env.gain.exponentialRampToValueAtTime(.0001, now + duration);
        osc.connect(env).connect(master);
        osc.start(now);
        osc.stop(now + duration + .02);
        osc.onended = () => {
            osc.disconnect();
            env.disconnect();
        };
    }
    return { get active() { return enabled; }, async start() {
            if (!context)
                setup();
            await context.resume();
            enabled = true;
            master.gain.setTargetAtTime(level, context.currentTime, .06);
        }, async stop() {
            enabled = false;
            await context.suspend();
        }, volume(value) {
            level = value;
            if (context)
                master.gain.setTargetAtTime(level, context.currentTime, .08);
        }, environment(wave, wind) {
            if (context) {
                surf.frequency.setTargetAtTime(500 + wave * 2300, context.currentTime, .3);
                air.frequency.setTargetAtTime(300 + wind * 1300, context.currentTime, .3);
            }
        }, click() { tone(560, 730, .09, .065, 'sine'); }, place() {
            tone(510, 850, .15, .075, 'sine');
            tone(780, 1120, .22, .048, 'sine', .08);
        } };
})();
