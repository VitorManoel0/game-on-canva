sprites = {
    idle: 'assets/imagens/personagens/wizard/Idle.png',
    direita: 'assets/imagens/personagens/wizard/Run.png',
    pulo: 'assets/imagens/personagens/wizard/Jump.png'
}

class Jogador {
    constructor(ctx, teclado, som) {
        this.largura = 32;
        this.altura = 32;
        this.escalaSprite = 2.8;
        this.larguraDesenho = Math.round(this.largura * this.escalaSprite);
        this.alturaDesenho = Math.round(this.altura * this.escalaSprite);
        this.offsetDesenhoX = Math.round((this.largura - this.larguraDesenho) / 2);
        this.offsetDesenhoY = (this.altura - this.alturaDesenho) + 25;
        this.frameLargura = 231;
        this.frameAltura = 190;
        this.ctx = ctx;
        this.teclado = teclado;
        this.x = 0;
        this.y = 0;
        this.velocidade = 3;
        this.deltaBase = 1000 / 60; // Base de 60 FPS para normalização
        this.deltaScale = 1;
        this.xAnterior = 0;
        this.yAnterior = 0;

        // Configuração da animação
        this.frameAtual = 0;
        this.totalFrames = 6;
        this.tempoFrame = 150;
        this.ultimoTempo = 0;
        this.animacaoAtual = 'idle';

        // Direção do sprite
        this.direcao = 1;

        // Física do pulo
        this.velocidadeY = 0;
        this.gravidade = 0.4;
        this.forcaPulo = -8;
        this.noChao = false;
        this.naAgua = false;
        this.fatorGravidadeAgua = 0.18;
        this.velocidadeMaxAfundando = 1.2;
        this.alturaChao = ctx.canvas.height - this.altura; // Posição do chão

        this.jogador = new Image();
        this.jogador.src = sprites.idle;
        this.som = som;
    }

    definirAnimacao(animacao, totalFrames) {
        if (this.animacaoAtual !== animacao) {
            this.animacaoAtual = animacao;
            this.jogador.src = sprites[animacao];
            this.totalFrames = totalFrames;
            this.frameAtual = 0;
            this.ultimoTempo = 0;
        }
    }

    pular() {
        if (this.noChao && !this.naAgua) {
            this.velocidadeY = this.forcaPulo;
            this.noChao = false;
            this.som.currentTime = 0;
            this.som.play().catch(() => { });
        }
    }

    aplicarGravidade() {
        if (this.naAgua) {
            this.noChao = false;
            this.velocidadeY += (this.gravidade * this.fatorGravidadeAgua) * this.deltaScale;
            if (this.velocidadeY > this.velocidadeMaxAfundando) {
                this.velocidadeY = this.velocidadeMaxAfundando;
            }
        } else {
            this.velocidadeY += this.gravidade * this.deltaScale;
        }

        this.y += this.velocidadeY * this.deltaScale;

        if (this.y >= this.alturaChao) {
            this.y = this.alturaChao;
            this.velocidadeY = 0;
            this.noChao = true;
        }
    }

    movimentacao() {
        if (this.teclado.direita) {
            if (this.x < this.ctx.canvas.width - this.largura)
                this.x += this.velocidade * this.deltaScale;
        }
        if (this.teclado.esquerda) {
            if (this.x > 0)
                this.x -= this.velocidade * this.deltaScale;
        }
        if (this.teclado.cima || this.teclado.espaco) {
            this.pular();
        }

        // Limites após normalização por delta
        if (this.x < 0) this.x = 0;
        const limiteDireito = this.ctx.canvas.width - this.largura;
        if (this.x > limiteDireito) this.x = limiteDireito;
    }

    atualizarFrame(deltaTime, deltaReferencia = this.deltaBase) {
        if (jogoPausado) return; // Não atualizar se o jogo estiver pausado

        this.deltaScale = Math.max(0.5, Math.min(2, deltaTime / deltaReferencia));

        this.xAnterior = this.x;
        this.yAnterior = this.y;

        this.movimentacao();
        this.mudaSprite();
        this.aplicarGravidade();

        // Atualiza a animação
        this.ultimoTempo += deltaTime;

        if (this.ultimoTempo >= this.tempoFrame) {
            this.frameAtual++;
            if (this.frameAtual >= this.totalFrames) {
                this.frameAtual = 0;
            }
            this.ultimoTempo = 0;
        }
    }

    atualizar(deltaTime, deltaReferencia = this.deltaBase) {
        this.atualizarFrame(deltaTime, deltaReferencia);
    }

    entrarNaAgua() {
        this.naAgua = true;
        if (this.velocidadeY < 0) {
            this.velocidadeY = 0;
        }
    }

    sairDaAgua() {
        this.naAgua = false;
    }

    mudaSprite() {
        if (!this.noChao) {
            this.definirAnimacao('pulo', 2);
            if (this.teclado.esquerda) {
                this.direcao = -1;
            }
            if (this.teclado.direita) {
                this.direcao = 1;
            }
        }
        else if (this.teclado.direita) {
            this.definirAnimacao('direita', 8);
            this.direcao = 1;
        }
        else if (this.teclado.esquerda) {
            this.definirAnimacao('direita', 8);
            this.direcao = -1;
        }
        else {
            this.definirAnimacao('idle', 6);
        }
    }

    desenhar() {
        this.ctx.save();

        let posIniX = this.frameLargura * this.frameAtual;
        const destinoX = this.x + this.offsetDesenhoX;
        const destinoY = this.y + this.offsetDesenhoY;

        if (this.direcao === -1) {
            // Espelha horizontalmente
            this.ctx.scale(-1, 1);
            this.ctx.drawImage(
                this.jogador,
                posIniX, 0,
                this.frameLargura, this.frameAltura,
                -destinoX - this.larguraDesenho, destinoY, // Inverte a posição X
                this.larguraDesenho, this.alturaDesenho
            );
        } else {

            this.ctx.drawImage(
                this.jogador,
                posIniX, 0,                 // posição no sprite sheet
                this.frameLargura, this.frameAltura, // tamanho do recorte
                destinoX, destinoY,            // posição no canvas
                this.larguraDesenho, this.alturaDesenho  // tamanho de exibição
            );
        }
        this.ctx.restore();
    }
}
