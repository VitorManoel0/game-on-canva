export function sobrepoe(a, b) {
    return a.x < b.x + b.largura && a.x + a.largura > b.x
        && a.y < b.y + b.altura && a.y + a.altura > b.y;
}

export function resolverColisoes(jogador, plataformas, tipoTrampolim) {
    jogador.noChao = false;
    let saltouDoTrampolim = false;

    for (const plataforma of plataformas) {
        const direita = plataforma.x + plataforma.largura;
        const base = plataforma.y + plataforma.altura;
        const sobrepoeNaHorizontal = jogador.x < direita
            && jogador.x + jogador.largura > plataforma.x;

        if (sobrepoeNaHorizontal) {
            const peAnterior = jogador.yAnterior + jogador.altura;
            const peAtual = jogador.y + jogador.altura;
            if (jogador.velocidadeY >= 0 && peAnterior <= plataforma.y && peAtual >= plataforma.y) {
                jogador.y = plataforma.y - jogador.altura;
                const trampolim = plataforma.tipo === tipoTrampolim;
                jogador.velocidadeY = trampolim ? -Math.abs(jogador.forcaPulo) * 1.2 : 0;
                jogador.noChao = !trampolim;
                saltouDoTrampolim ||= trampolim;
                continue;
            }

            if (jogador.velocidadeY < 0 && jogador.yAnterior >= base && jogador.y <= base) {
                jogador.y = base;
                jogador.velocidadeY = 0;
                continue;
            }
        }

        if (sobrepoe(jogador, plataforma)) {
            if (jogador.xAnterior >= direita) {
                jogador.x = direita;
            } else if (jogador.xAnterior + jogador.largura <= plataforma.x) {
                jogador.x = plataforma.x - jogador.largura;
            }
        }
    }

    return saltouDoTrampolim;
}
