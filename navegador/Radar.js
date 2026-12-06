const RAIO = 82;
const LARGURA_ROTULO = 78;
const ALTURA_LINHA = 11;
const MAX_LINHAS = 3;

function caminhoPoligono(ctx, pontos) {
    ctx.beginPath();
    ctx.moveTo(pontos[0].x, pontos[0].y);
    for (const { x, y } of pontos.slice(1)) ctx.lineTo(x, y);
    ctx.closePath();
}

function quebrarRotulo(ctx, rotulo) {
    const texto = rotulo.replaceAll('_', ' ').trim().toUpperCase();
    const palavras = texto.split(/\s+/);
    const linhaPorPalavra = palavras.length > 1
        && palavras.every(palavra => ctx.measureText(palavra).width <= LARGURA_ROTULO);
    const partes = linhaPorPalavra ? palavras : [...texto];
    const separador = linhaPorPalavra ? ' ' : '';
    const linhas = [];
    let linha = '';
    for (const parte of partes) {
        const tentativa = linha ? linha + separador + parte : parte;
        if (linha && ctx.measureText(tentativa).width > LARGURA_ROTULO) {
            linhas.push(linha.trim());
            linha = parte.trimStart();
        } else {
            linha = tentativa;
        }
    }
    if (linha) linhas.push(linha.trimEnd());

    if (linhas.length <= MAX_LINHAS) return linhas;

    const resultado = linhas.slice(0, MAX_LINHAS);
    let ultima = resultado[MAX_LINHAS - 1];
    while (ultima && ctx.measureText(ultima + '…').width > LARGURA_ROTULO) ultima = ultima.slice(0, -1);
    resultado[MAX_LINHAS - 1] = ultima + '…';
    return resultado;
}

export function desenharRadar(ctx, atributos, paleta) {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);
    const entradas = Object.entries(atributos);
    if (!entradas.length) return;

    const centro = { x: width / 2, y: height / 2 };
    const eixos = entradas.map(([rotulo, valor], indice) => {
        const angulo = (Math.PI * 2 * indice) / entradas.length - Math.PI / 2;
        return { rotulo, valor, dx: Math.cos(angulo), dy: Math.sin(angulo) };
    });
    const ponto = (eixo, raio) => ({
        x: centro.x + eixo.dx * raio,
        y: centro.y + eixo.dy * raio
    });

    ctx.save();
    ctx.strokeStyle = paleta.chartGrid;
    ctx.lineWidth = 1;
    for (let nivel = 1; nivel <= 5; nivel++) {
        caminhoPoligono(ctx, eixos.map(eixo => ponto(eixo, RAIO * nivel / 5)));
        ctx.stroke();
    }

    ctx.strokeStyle = paleta.chartAxis;
    ctx.beginPath();
    for (const eixo of eixos) {
        const { x, y } = ponto(eixo, RAIO);
        ctx.moveTo(centro.x, centro.y);
        ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = paleta.text;
    ctx.font = '11px ArcadeFont, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const eixo of eixos) {
        const { x, y } = ponto(eixo, RAIO + 24);
        const linhas = quebrarRotulo(ctx, eixo.rotulo);
        const inicioY = y - (linhas.length - 1) * ALTURA_LINHA / 2;
        linhas.forEach((linha, i) => ctx.fillText(linha, x, inicioY + i * ALTURA_LINHA));
    }

    const valores = eixos.map(eixo => ponto(eixo, RAIO * eixo.valor / 10));
    caminhoPoligono(ctx, valores);
    ctx.fillStyle = paleta.chartFill;
    ctx.fill();
    ctx.strokeStyle = paleta.chartStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = paleta.chartPoint;
    for (const { x, y } of valores) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}
