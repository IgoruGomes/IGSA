const $ = id => document.getElementById(id);
/* ---------- Entrada com fogos ---------- */
const entrada = $("entrada");
if (entrada) {
    if (location.hash === "#inicio") history.replaceState(null, "", location.pathname);
    if (!document.documentElement.classList.contains("com-entrada")) entrada.remove();
    else {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) entrada.classList.add("parada");
        else { Fogos.comecar(); setTimeout(() => Fogos.ano("2027"), 700); }
        // O toque dela libera o som no navegador
        entrada.addEventListener("click", () => {
            Musica.tocar("fundo");
            Fogos.apagarAno(); Fogos.parar(2.5);
            entrada.classList.add("saindo");
            document.documentElement.classList.remove("com-entrada");
            setTimeout(() => entrada.remove(), 1000);
        }, { once: true });
    }
}
$("soltar-fogos")?.addEventListener("click", () => Fogos.show(4));
if (!ANO_NOVO) document.querySelectorAll(".so-ano-novo").forEach(e => e.remove());

/* ---------- Cartas ---------- */
const carta = $("carta");
function escreverEm(lugar, texto) {
    lugar.replaceChildren(...texto.trim().split(/\n\s*\n/).map(t => {
        const p = document.createElement("p"); p.textContent = t.trim(); return p;
    }));
}
function abrirCarta(titulo, texto, classe) {
    $("carta-titulo").textContent = titulo;
    escreverEm($("carta-texto"), texto);
    if ($("abrir-segunda")) $("abrir-segunda").hidden = classe !== "longa";
    carta.className = classe;
    carta.showModal();
    carta.querySelector(".papel").scrollTop = 0;
}
function mensagemDoDia() {
    const h = new Date();
    const dia = Math.round((Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) - Date.UTC(h.getFullYear(), 0, 0)) / 864e5);
    abrirCarta("Mensagem do dia", MENSAGENS_DO_DIA[dia % MENSAGENS_DO_DIA.length], "curta");
}
$("abrir-dia").addEventListener("click", mensagemDoDia);

$("abrir-ano-novo")?.addEventListener("click", () => abrirCarta("Feliz Ano Novo!", MENSAGEM_ANO_NOVO, "longa"));

/* Segunda e terceira mensagens: a Snowman toca nas duas */
const segunda = $("segunda"), terceira = $("terceira");
if (segunda) {
    let voltarFundo = false, seguindo = false;
    escreverEm($("segunda-texto"), SEGUNDA_MENSAGEM);
    escreverEm($("terceira-texto"), TERCEIRA_MENSAGEM);
    const abrir = d => { d.showModal(); d.querySelector(".papel").scrollTop = 0; };
    const voltarMusica = () => { Musica.pausar("segunda"); if (voltarFundo) Musica.tocar("fundo"); };
    $("abrir-segunda")?.addEventListener("click", () => {
        carta.close();
        voltarFundo = Musica.tocandoFundo();
        Musica.pausar("fundo"); Musica.tocar("segunda");
        abrir(segunda);
    });
    $("abrir-terceira").addEventListener("click", () => { seguindo = true; segunda.close(); abrir(terceira); });
    segunda.addEventListener("close", () => { if (seguindo) seguindo = false; else voltarMusica(); });
    terceira.addEventListener("close", voltarMusica);
    // O desenho se faz na frente dela quando aparece na tela
    const desenho = segunda.querySelector(".desenho");
    new IntersectionObserver(l => { if (l.at(-1).isIntersecting) desenho.classList.add("desenhando"); }, { threshold: .35 }).observe(desenho);
    segunda.addEventListener("close", () => desenho.classList.remove("desenhando"));
}

/* ---------- Galeria completa ---------- */
$("ver-todas")?.addEventListener("click", e => { $("mais-fotos").hidden = false; e.target.remove(); });

/* ---------- Fotos ampliadas ---------- */
const visor = $("visor"), fotos = [...document.querySelectorAll(".foto")];
let atual = 0;
function mostrarFoto(i) {
    atual = (i + fotos.length) % fotos.length;
    $("visor-img").src = fotos[atual].dataset.grande;
    $("visor-conta").textContent = `${atual + 1} de ${fotos.length}`;
}
fotos.forEach((f, i) => f.addEventListener("click", () => { mostrarFoto(i); visor.showModal(); }));
$("anterior").addEventListener("click", () => mostrarFoto(atual - 1));
$("proxima").addEventListener("click", () => mostrarFoto(atual + 1));
visor.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") mostrarFoto(atual - 1);
    if (e.key === "ArrowRight") mostrarFoto(atual + 1);
});
let toqueX = 0;
visor.addEventListener("touchstart", e => toqueX = e.touches[0].clientX, { passive: true });
visor.addEventListener("touchend", e => {
    const d = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(d) > 50) mostrarFoto(atual + (d < 0 ? 1 : -1));
});

/* Fechar no botão ou tocando fora */
[carta, segunda, terceira, visor].forEach(d => d?.addEventListener("click", e => {
    if (e.target === d || e.target.closest(".fechar")) d.close();
}));
