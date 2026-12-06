import { sobrepoe } from './Colisao.js';

export class Fogo {
    constructor({ intervalMs = 10000, durationMs = 5000, flameHeight = 24, zones = [] }) {
        this.intervaloMs = intervalMs;
        this.duracaoMs = durationMs;
        this.ativo = false;
        this.restanteMs = intervalMs;
        const altura = Math.max(12, flameHeight + 8);
        this.areasDeContato = zones.map(({ x, y, width }) => ({
            x, y: y - altura, largura: width, altura
        }));
    }

    atualizar(deltaMs) {
        this.restanteMs -= deltaMs;
        if (this.restanteMs <= 0) {
            this.ativo = !this.ativo;
            this.restanteMs += this.ativo ? this.duracaoMs : this.intervaloMs;
        }
    }

    atingiu(jogador) {
        return this.ativo && this.areasDeContato.some(area => sobrepoe(jogador, area));
    }
}
