import { sobrepoe, resolverColisoes } from './regras/Colisao.js';

export const TAMANHO_TILE = 32;
export const TIPOS_TILE = Object.freeze({
    FUNDO: 12,
    SAIDA: 56,
    TRAMPOLIM: 87,
    AGUA: 164
});

export class Mapa {
    constructor(linhas) {
        this.largura = linhas[0].length * TAMANHO_TILE;
        this.altura = linhas.length * TAMANHO_TILE;
        this.tiles = linhas.flatMap((linha, y) => linha.map((tipo, x) => ({
            x: x * TAMANHO_TILE,
            y: y * TAMANHO_TILE,
            largura: TAMANHO_TILE,
            altura: TAMANHO_TILE,
            tipo
        })));
        this.aguas = this.tiles.filter(tile => tile.tipo === TIPOS_TILE.AGUA);
        this.saidas = this.tiles.filter(tile => tile.tipo === TIPOS_TILE.SAIDA);
        this.plataformas = this.tiles.filter(tile =>
            tile.tipo !== TIPOS_TILE.FUNDO && tile.tipo !== TIPOS_TILE.AGUA && tile.tipo !== TIPOS_TILE.SAIDA
        );
    }

    tocaAgua(jogador) {
        return this.aguas.some(tile => sobrepoe(jogador, tile));
    }

    tocaSaida(jogador) {
        return this.saidas.some(tile => sobrepoe(jogador, tile));
    }

    resolverColisao(jogador) {
        return resolverColisoes(jogador, this.plataformas, TIPOS_TILE.TRAMPOLIM);
    }
}
