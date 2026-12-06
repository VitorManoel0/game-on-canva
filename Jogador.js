export const PASSO_MS = 1000 / 60;

export class Jogador {
    constructor() {
        this.largura = 32;
        this.altura = 32;
        this.velocidade = 3;
        this.gravidade = 0.4;
        this.forcaPulo = -8;
        this.reposicionar(0, 0);
    }

    reposicionar(x, y) {
        this.x = this.xAnterior = x;
        this.y = this.yAnterior = y;
        this.velocidadeY = 0;
        this.noChao = false;
        this.naAgua = false;
        this.andando = false;
        this.direcao = 1;
    }

    definirContatoComAgua(naAgua) {
        this.naAgua = naAgua;
        if (naAgua && this.velocidadeY < 0) this.velocidadeY = 0;
    }

    pular() {
        if (!this.noChao || this.naAgua) return false;

        this.velocidadeY = this.forcaPulo;
        this.noChao = false;
        return true;
    }

    atualizar(comandos, limites, deltaMs) {
        const escala = deltaMs / PASSO_MS;
        this.xAnterior = this.x;
        this.yAnterior = this.y;

        if (comandos.direita) this.direcao = 1;
        else if (comandos.esquerda) this.direcao = -1;
        this.andando = comandos.direita || comandos.esquerda;

        const movimento = Number(Boolean(comandos.direita)) - Number(Boolean(comandos.esquerda));
        const destinoX = this.x + movimento * this.velocidade * escala;
        const limiteDireito = limites.largura - this.largura;
        this.x = Math.max(0, Math.min(limiteDireito, destinoX));

        const pulou = Boolean(comandos.pulo && this.pular());
        this.aplicarGravidade(escala, limites.altura - this.altura);
        return pulou;
    }

    aplicarGravidade(escala, limiteInferior) {
        if (this.naAgua) {
            this.noChao = false;
            this.velocidadeY = Math.min(1.2, this.velocidadeY + this.gravidade * 0.18 * escala);
        } else {
            this.velocidadeY += this.gravidade * escala;
        }

        this.y += this.velocidadeY * escala;
        if (this.y >= limiteInferior) {
            this.y = limiteInferior;
            this.velocidadeY = 0;
        }
    }
}
