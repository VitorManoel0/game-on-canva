import { sobrepoe } from './regras/Colisao.js';

export class Personagem {
    constructor({ x, y, categoria, nome, direcao }, dados) {
        this.id = `${categoria}/${nome}`;
        this.nome = nome;
        this.dados = dados;
        this.x = x;
        this.y = y;
        this.largura = 32;
        this.altura = 32;
        this.direcao = [-1, 'esquerda', 'left'].includes(direcao) ? -1 : 1;
    }

    encontra(jogador) {
        return sobrepoe(this, jogador);
    }
}
