import { Jogador } from './Jogador.js';
import { Mapa, TAMANHO_TILE } from './Mapa.js';
import { Personagem } from './Personagem.js';
import { Fogo } from './regras/Fogo.js';

const TEMPO_SUBMERSO_MS = 1400;
const ESPERA_APOS_FOGO_MS = 1000;
const PONTO_INICIAL = { x: TAMANHO_TILE, peY: 15 * TAMANHO_TILE };

export class Partida {
    constructor(fases, catalogo) {
        this.fases = fases;
        this.catalogo = catalogo;
        this.jogador = new Jogador();
        this.iniciarFase(0);
    }

    get fase() {
        return this.fases[this.indiceFase];
    }

    iniciarFase(indice) {
        this.indiceFase = indice;
        this.mapa = new Mapa(this.fase.mapa);
        this.personagens = this.fase.personagens.map(dados =>
            new Personagem(dados, this.catalogo[dados.categoria][dados.nome])
        );
        this.visitados = new Set();
        this.fogo = this.fase.fireHazard?.enabled ? new Fogo(this.fase.fireHazard) : null;
        this.estado = 'jogando';
        this.tempoNaAguaMs = 0;
        this.reinicioEmMs = 0;
        this.jogador.reposicionar(PONTO_INICIAL.x, PONTO_INICIAL.peY - this.jogador.altura);
    }

    fecharDialogo() {
        if (this.estado === 'dialogo') this.estado = 'jogando';
    }

    atualizar(comandos, deltaMs) {
        const eventos = [];
        if (this.estado === 'dialogo' || this.estado === 'vitoria') return eventos;

        this.fogo?.atualizar(deltaMs);
        if (this.estado === 'morteNoFogo') {
            this.reinicioEmMs -= deltaMs;
            if (this.reinicioEmMs <= 0) this.reiniciarFase(eventos);
            return eventos;
        }

        const { jogador, mapa } = this;
        jogador.definirContatoComAgua(mapa.tocaAgua(jogador));
        const pulou = jogador.atualizar(comandos, mapa, deltaMs);
        const saltouDoTrampolim = mapa.resolverColisao(jogador);
        if (pulou || saltouDoTrampolim) eventos.push({ tipo: 'jogadorPulou' });
        jogador.definirContatoComAgua(mapa.tocaAgua(jogador));

        this.tempoNaAguaMs = jogador.naAgua ? this.tempoNaAguaMs + deltaMs : 0;
        if (this.tempoNaAguaMs >= TEMPO_SUBMERSO_MS) {
            this.reiniciarFase(eventos);
            return eventos;
        }

        if (this.fogo?.atingiu(jogador)) {
            this.estado = 'morteNoFogo';
            this.reinicioEmMs = ESPERA_APOS_FOGO_MS;
            return eventos;
        }

        if (mapa.tocaSaida(jogador) && this.visitados.size === this.personagens.length) {
            this.avancarFase(eventos);
            return eventos;
        }

        const encontro = this.personagens.find(personagem =>
            !this.visitados.has(personagem.id) && personagem.encontra(jogador)
        );
        if (encontro) {
            this.visitados.add(encontro.id);
            this.estado = 'dialogo';
            eventos.push({ tipo: 'dialogoAberto', personagem: encontro });
        }

        return eventos;
    }

    avancarFase(eventos) {
        const proximaFase = this.indiceFase + 1;
        if (proximaFase === this.fases.length) {
            this.estado = 'vitoria';
            eventos.push({ tipo: 'jogoConcluido' });
            return;
        }

        this.iniciarFase(proximaFase);
        eventos.push({ tipo: 'faseIniciada' });
    }

    reiniciarFase(eventos) {
        this.iniciarFase(this.indiceFase);
        eventos.push({ tipo: 'faseReiniciada' });
    }
}
