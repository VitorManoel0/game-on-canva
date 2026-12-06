import { Partida } from './Game.js';
import { PASSO_MS } from './Jogador.js';
import { PERSONAGENS } from './Personagens.js';
import { LEVELS } from './assets/levels/levels.js';
import { DialogSystem } from './DialogSystem.js';
import { conectarControles } from './navegador/Controles.js';
import { AudioJogo } from './navegador/AudioJogo.js';
import { Renderizador } from './navegador/Renderizador.js';

const MAX_TEMPO_POR_QUADRO_MS = 100;
const partida = new Partida(LEVELS, PERSONAGENS);
const dialogo = new DialogSystem(document, () => partida.fecharDialogo());
const controles = conectarControles(window, () => partida.estado === 'jogando');
const audio = new AudioJogo(document);
const renderizador = new Renderizador();
const layoutMobile = window.matchMedia('(max-width: 768px)');
const contextoDesktop = document.getElementById('desenho1').getContext('2d');
const contextoMobile = document.getElementById('desenho1-mobile').getContext('2d');
const telaFinal = document.getElementById('telaFimDeJogo');
const jogarNovamente = document.getElementById('btnJogarNovamente');

function prepararFase() {
    dialogo.aplicarPaleta(partida.fase.dialogPalette);
    renderizador.prepararFase(partida);
}

function responderAoEvento(evento) {
    switch (evento.tipo) {
        case 'jogadorPulou':
            audio.tocarPulo();
            break;
        case 'dialogoAberto':
            audio.tocarInteracao();
            dialogo.mostrarDialogo(evento.personagem);
            break;
        case 'faseReiniciada':
            controles.limpar();
            prepararFase();
            break;
        case 'faseIniciada':
            prepararFase();
            break;
        case 'jogoConcluido':
            controles.limpar();
            telaFinal.classList.remove('hidden');
            jogarNovamente.focus();
            break;
    }
}

jogarNovamente.addEventListener('click', () => {
    controles.limpar();
    partida.iniciarFase(0);
    prepararFase();
    telaFinal.classList.add('hidden');
});

let ultimoQuadro;
let acumuladoMs = 0;

document.addEventListener('visibilitychange', () => {
    ultimoQuadro = undefined;
    acumuladoMs = 0;
    controles.limpar();
});

function quadro(agora) {
    const deltaMs = Math.min(agora - (ultimoQuadro ?? agora), MAX_TEMPO_POR_QUADRO_MS);
    ultimoQuadro = agora;
    acumuladoMs += deltaMs;

    // A simulação avança em passos fixos nas telas de 60 Hz e nas de alta frequência.
    while (acumuladoMs >= PASSO_MS) {
        acumuladoMs -= PASSO_MS;
        for (const evento of partida.atualizar(controles.ler(), PASSO_MS)) responderAoEvento(evento);
    }

    const ctx = layoutMobile.matches ? contextoMobile : contextoDesktop;
    renderizador.desenhar(ctx, partida, deltaMs);
    requestAnimationFrame(quadro);
}

prepararFase();
requestAnimationFrame(quadro);
