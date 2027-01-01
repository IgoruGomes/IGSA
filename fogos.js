// Fogos de artifício. Fogos.comecar(), Fogos.ano("2027"), Fogos.parar(segundos)
const Fogos = (() => {
    const CORES = ["#ffd166", "#ff4fd8", "#5ee7ff", "#ff7a59", "#b388ff", "#8dffb0", "#ffffff"];
    const FORMAS = ["esfera", "esfera", "anel", "duplo", "flor", "espiral", "estrela", "chorao"];
    const entre = (a, b) => a + Math.random() * (b - a), um = l => l[Math.random() * l.length | 0];
    let tela, c, L = 0, A = 0, foguetes = [], faiscas = [], letras = [], saindo = false, rodando = false, antes = 0, relogio;

    function medir() {
        const d = Math.min(devicePixelRatio || 1, 2);
        L = innerWidth; A = innerHeight;
        tela.width = L * d; tela.height = A * d; c.setTransform(d, 0, 0, d, 0, 0);
    }
    function preparar() {
        if (tela) return;
        tela = document.createElement("canvas"); tela.className = "fogos"; tela.setAttribute("aria-hidden", "true");
        document.body.append(tela); c = tela.getContext("2d"); medir(); addEventListener("resize", medir);
    }
    function lancar(x, alvo, aoChegar) {
        preparar();
        foguetes.push({ x: x ?? entre(L * .1, L * .9), alvo: alvo ?? entre(A * .1, A * .5), y: A, t: 0, dur: entre(.8, 1.05), aoChegar });
        if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); }
    }
    function explodir(x, y) {
        const forma = um(FORMAS), c1 = um(CORES), c2 = um(CORES), R = Math.min(L * .9, A * .6) * entre(.7, 1), n = 90;
        for (let i = 0; i < n; i++) {
            let a = i / n * Math.PI * 2, v = entre(.95, 1), cor = i % 2 ? c1 : c2, vida = entre(1.3, 2);
            if (forma === "esfera" || forma === "chorao") { a = Math.random() * 6.3; v = Math.sqrt(Math.random()); }
            if (forma === "chorao") vida = entre(2, 3);
            if (forma === "duplo") v *= i % 3 ? 1 : .5;
            if (forma === "flor") v = .4 + .6 * Math.abs(Math.sin(a * 2.5));
            if (forma === "espiral") { const p = i / n; a = p * 18.8 + (i % 2) * Math.PI; v = .1 + p * .9; }
            if (forma === "estrela") { const s = (a / (Math.PI / 5)) % 2; v = 1 - .58 * (s < 1 ? s : 2 - s); a -= Math.PI / 2; }
            faiscas.push({ x, y, vx: Math.cos(a) * v * R, vy: Math.sin(a) * v * R, t: 0, vida, cor, g: forma === "chorao" ? 120 : 55 });
        }
    }
    function escrever(texto) {
        const w = Math.min(L * .84, 760), h = w * .4 | 0, k = document.createElement("canvas"); k.width = w; k.height = h;
        const g = k.getContext("2d"); g.font = `800 ${w * .36}px Montserrat, Arial, sans-serif`;
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texto, w / 2, h / 2, w);
        const px = g.getImageData(0, 0, k.width, k.height).data, p = w < 500 ? 6 : 10;
        for (let y = 0; y < k.height; y += p) for (let x = 0; x < k.width; x += p)
            if (px[(y * k.width + x) * 4 + 3] > 128)
                letras.push({ dx: x - w / 2, dy: y - h / 2, t: -entre(0, .15), q: 0, cor: Math.random() < .7 ? "#ffd166" : "#fff", r: p * .27, f: Math.random() * 6 });
    }
    // O ano fica aceso até a entrada fechar
    function ano(texto) { preparar(); lancar(L / 2, A * .36, () => { if (!saindo) escrever(texto); }); }

    function quadro(agora) {
        const dt = Math.min(Math.max(agora - antes, 0) / 1000, .05); antes = agora;
        c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, L, A);
        c.globalCompositeOperation = "lighter"; c.lineCap = "round";
        foguetes = foguetes.filter(o => {
            o.t += dt / o.dur;
            const p = Math.min(o.t, 1), y = A + (o.alvo - A) * (1 - (1 - p) ** 2), k = 60 * (1 - p) + 6, g = c.createLinearGradient(0, y, 0, y + k);
            g.addColorStop(0, "#ffe9b8"); g.addColorStop(1, "rgba(255,120,60,0)");
            c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = 2.6; c.beginPath(); c.moveTo(o.x, y); c.lineTo(o.x, y + k); c.stroke();
            if (p < 1) return true;
            o.aoChegar ? o.aoChegar() : explodir(o.x, y);
            return false;
        });
        faiscas = faiscas.filter(s => {
            if ((s.t += dt) > s.vida) return false;
            const m = Math.exp(-2.1 * dt); s.vx *= m; s.vy = s.vy * m + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
            const k = 1 - s.t / s.vida; c.globalAlpha = Math.min(k * 1.5, 1) * (k < .4 ? entre(.4, 1) : 1);
            c.strokeStyle = s.cor; c.lineWidth = 1.9; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * .08, s.y - s.vy * .08); c.stroke();
            return true;
        });
        letras = letras.filter(s => {
            s.t += dt; if (saindo) s.q += dt;
            if (s.q > .8) return false;
            const p = Math.min(Math.max(s.t / .9, 0), 1), e = 1 - (1 - p) ** 4;
            c.globalAlpha = (1 - s.q / .8) * (.8 + .2 * Math.sin(s.t * 6 + s.f)); c.fillStyle = s.cor;
            c.beginPath(); c.arc(L / 2 + s.dx * e, A * .36 + s.dy * e + 90 * s.q * s.q, s.r, 0, 6.3); c.fill();
            return true;
        });
        if (foguetes.length || faiscas.length || letras.length) requestAnimationFrame(quadro);
        else { rodando = false; c.clearRect(0, 0, L, A); }
    }
    function comecar() { clearInterval(relogio); lancar(); relogio = setInterval(() => { if (!document.hidden) lancar(); }, 480); }
    function parar(segundos = 0) { setTimeout(() => clearInterval(relogio), segundos * 1000); }
    function show(segundos) { comecar(); const r = relogio; setTimeout(() => clearInterval(r), segundos * 1000); }
    function apagarAno() { saindo = true; }
    return { comecar, parar, show, ano, apagarAno };
})();
