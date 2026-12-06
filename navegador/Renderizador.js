import { Tileset } from '../Tileset.js';
import { TIPOS_TILE } from '../Mapa.js';
import { EfeitoFogo } from './EfeitoFogo.js';

const FONTE = 'ArcadeFont, Arial, sans-serif';
const ANIMACOES = {
    parado: { arquivo: 'Idle.png', quadros: 6 },
    corrida: { arquivo: 'Run.png', quadros: 8 },
    pulo: { arquivo: 'Jump.png', quadros: 2 }
};
const PASTA_WIZARD = 'assets/imagens/personagens/wizard/';

function escrever(ctx, texto, x, y, { tamanho, cor, alinhamento = 'left', contorno = 2 }) {
    ctx.save();
    ctx.font = `${tamanho}px ${FONTE}`;
    ctx.textAlign = alinhamento;
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = contorno;
    ctx.strokeStyle = 'black';
    ctx.fillStyle = cor;
    ctx.strokeText(texto, x, y);
    ctx.fillText(texto, x, y);
    ctx.restore();
}

function desenharSprite(ctx, imagem, quadro, frame, destino, direcao) {
    if (!imagem?.complete || !imagem.naturalWidth) return;

    ctx.save();
    ctx.translate(destino.x + (direcao === -1 ? destino.largura : 0), destino.y);
    ctx.scale(direcao, 1);
    ctx.drawImage(imagem, quadro * frame.largura, 0, frame.largura, frame.altura,
        0, 0, destino.largura, destino.altura);
    ctx.restore();
}

export class Renderizador {
    constructor() {
        this.imagens = new Map();
        this.tileset = new Tileset('assets/brackeys_platformer_assets/sprites/world_tileset.png', 16, 16);
        for (const { arquivo } of Object.values(ANIMACOES)) this.imagem(PASTA_WIZARD + arquivo);
    }

    imagem(caminho) {
        if (!caminho) return null;
        if (!this.imagens.has(caminho)) {
            const imagem = new Image();
            imagem.src = caminho;
            this.imagens.set(caminho, imagem);
        }
        return this.imagens.get(caminho);
    }

    prepararFase(partida) {
        this.fundo = this.imagem(partida.fase.background);
        for (const personagem of partida.personagens) this.imagem(personagem.dados.assets);
        this.efeitoFogo = partida.fogo ? new EfeitoFogo(partida.fase.fireHazard) : null;
        this.tempoFaseMs = 0;
        this.tempoAnimacaoMs = 0;
        this.animacao = 'parado';
    }

    desenhar(ctx, partida, deltaMs) {
        const { canvas } = ctx;
        this.tempoFaseMs += deltaMs;
        this.desenharFundo(ctx, canvas.width, canvas.height);
        for (const personagem of partida.personagens) {
            this.desenharPersonagem(ctx, personagem, partida.visitados.has(personagem.id));
        }
        this.desenharMapa(ctx, partida.mapa);
        this.efeitoFogo?.desenhar(ctx, partida.fogo.ativo, partida.estado === 'dialogo', deltaMs);

        if (partida.estado !== 'morteNoFogo') {
            this.desenharJogador(ctx, partida.jogador, partida.estado === 'jogando' ? deltaMs : 0);
        }
        this.desenharIndicadores(ctx, partida);
    }

    desenharFundo(ctx, largura, altura) {
        if (this.fundo?.complete && this.fundo.naturalWidth) {
            ctx.drawImage(this.fundo, 0, 0, largura, altura);
            return;
        }

        const gradiente = ctx.createLinearGradient(0, 0, 0, altura);
        gradiente.addColorStop(0, '#FFB6C1');
        gradiente.addColorStop(0.5, '#FF69B4');
        gradiente.addColorStop(1, '#000000');
        ctx.fillStyle = gradiente;
        ctx.fillRect(0, 0, largura, altura);
    }

    desenharMapa(ctx, mapa) {
        for (const { tipo, x, y, largura, altura } of mapa.tiles) {
            if (tipo !== TIPOS_TILE.AGUA) {
                this.tileset.desenharTile(ctx, tipo, x, y, 2);
                continue;
            }

            ctx.fillStyle = 'rgba(38, 145, 196, 0.55)';
            ctx.fillRect(x, y, largura, altura);
            ctx.fillStyle = 'rgba(190, 240, 255, 0.28)';
            ctx.fillRect(x, y, largura, Math.max(4, altura * 0.22));
        }
    }

    desenharPersonagem(ctx, personagem, visitado) {
        const { x, y, largura, altura, dados, direcao } = personagem;
        const centroX = x + largura / 2;
        if (!visitado) {
            const pulsacao = Math.sin(this.tempoFaseMs * 0.003) * 3;
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(centroX, y + altura / 2, largura / 2 + 5 + pulsacao, 0, Math.PI * 2);
            ctx.stroke();
            escrever(ctx, '💬', centroX, y - 10,
                { tamanho: 14, cor: 'white', alinhamento: 'center', contorno: 3 });
        }

        const quadro = Math.floor(this.tempoFaseMs / 200) % 4;
        desenharSprite(ctx, this.imagem(dados.assets), quadro, { largura, altura }, personagem, direcao);

        if (visitado) {
            escrever(ctx, '✓', centroX, y - 5,
                { tamanho: 24, cor: '#00FF00', alinhamento: 'center', contorno: 3 });
        }
    }

    desenharJogador(ctx, jogador, deltaMs) {
        const animacao = jogador.noChao ? (jogador.andando ? 'corrida' : 'parado') : 'pulo';
        if (animacao !== this.animacao) {
            this.animacao = animacao;
            this.tempoAnimacaoMs = 0;
        }
        this.tempoAnimacaoMs += deltaMs;

        const { arquivo, quadros } = ANIMACOES[animacao];
        const quadro = Math.floor(this.tempoAnimacaoMs / 150) % quadros;
        const largura = Math.round(jogador.largura * 2.8);
        const altura = Math.round(jogador.altura * 2.8);
        desenharSprite(ctx, this.imagem(PASTA_WIZARD + arquivo), quadro, { largura: 231, altura: 190 }, {
            x: jogador.x + Math.round((jogador.largura - largura) / 2),
            y: jogador.y + jogador.altura - altura + 25,
            largura,
            altura
        }, jogador.direcao);
    }

    desenharIndicadores(ctx, partida) {
        const visitados = partida.visitados.size;
        const total = partida.personagens.length;
        const largura = ctx.canvas.width;
        escrever(ctx, `PERSONAGENS: ${visitados}/${total}`, 10, 30,
            { tamanho: 20, cor: 'white', contorno: 3 });

        const pronto = visitados === total;
        const dica = pronto ? 'Va para a saida! →' : 'Encontre todos os personagens!';
        escrever(ctx, dica, largura / 2, 50,
            { tamanho: 16, cor: pronto ? '#00FF00' : 'yellow', alinhamento: 'center' });

        const { fogo } = partida;
        if (fogo) {
            const segundos = (Math.max(0, fogo.restanteMs) / 1000).toFixed(1);
            const aviso = fogo.ativo ? 'FOGO ATIVO' : 'FOGO EM';
            escrever(ctx, `${aviso}: ${segundos}s`, largura - 12, 30, {
                tamanho: 18, cor: fogo.ativo ? '#FF5A1F' : '#FFD54F', alinhamento: 'right', contorno: 3
            });
        }
    }
}
