// Músicas de fundo: arquivos da pasta Musica, sem nada aparecendo na tela
const Musica = (() => {
    const botao = document.getElementById("musica");
    const criar = (nome, volume) => {
        const a = new Audio(); a.loop = true; a.volume = volume; a.preload = "auto"; a.temArquivo = false;
        const tipos = [".m4a", ".mp3"]; let i = 0;
        a.addEventListener("error", () => { if (++i < tipos.length) { a.src = nome + tipos[i]; if (a.quer) tentar(a); } });
        a.addEventListener("loadedmetadata", () => { a.temArquivo = true; });
        a.src = nome + tipos[0];
        return a;
    };
    const tentar = a => a.play().catch(() => {});
    const som = { fundo: criar(MUSICA_DE_FUNDO, .55), segunda: criar(MUSICA_DA_SEGUNDA, .7) };

    som.fundo.addEventListener("loadedmetadata", () => {
        botao.hidden = false;
        const aviso = document.getElementById("aviso-musica"); if (aviso) aviso.hidden = false;
    });
    const rotulo = () => { botao.textContent = som.fundo.paused ? "Tocar música" : "Pausar música"; };
    som.fundo.addEventListener("play", rotulo); som.fundo.addEventListener("pause", rotulo);

    function tocar(n) { som[n].quer = true; tentar(som[n]); }
    function pausar(n) { som[n].quer = false; som[n].pause(); }
    botao.addEventListener("click", () => som.fundo.paused ? tocar("fundo") : pausar("fundo"));
    // Para quando ela sai da página e volta quando ela retorna
    document.addEventListener("visibilitychange", () => {
        for (const a of Object.values(som)) document.hidden ? a.pause() : a.quer && tentar(a);
    });
    return { tocar, pausar, tocandoFundo: () => !!som.fundo.quer };
})();
