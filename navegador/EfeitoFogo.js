const PASSO_ANIMACAO_MS = 1000 / 60;
const PALETA = [
    'rgba(7, 7, 7, 0)',
    'rgb(31, 7, 7)', 'rgb(47, 15, 7)', 'rgb(71, 15, 7)', 'rgb(87, 23, 7)',
    'rgb(103, 31, 7)', 'rgb(119, 31, 7)', 'rgb(143, 39, 7)', 'rgb(159, 47, 7)',
    'rgb(175, 63, 7)', 'rgb(191, 71, 7)', 'rgb(199, 71, 7)', 'rgb(223, 79, 7)',
    'rgb(223, 87, 7)', 'rgb(223, 87, 7)', 'rgb(215, 95, 7)', 'rgb(215, 95, 7)',
    'rgb(215, 103, 15)', 'rgb(207, 111, 15)', 'rgb(207, 119, 15)', 'rgb(207, 127, 15)',
    'rgb(207, 135, 23)', 'rgb(199, 135, 23)', 'rgb(199, 143, 23)', 'rgb(199, 151, 31)',
    'rgb(191, 159, 31)', 'rgb(191, 159, 31)', 'rgb(191, 167, 39)', 'rgb(191, 167, 39)',
    'rgb(191, 175, 47)', 'rgb(183, 175, 47)', 'rgb(183, 183, 47)', 'rgb(183, 183, 55)',
    'rgb(207, 207, 111)', 'rgb(223, 223, 159)', 'rgb(239, 239, 199)', 'rgb(255, 255, 255)'
];

export class EfeitoFogo {
    constructor({
        pixelSize = 4,
        flameHeight = 24,
        baseIntensity = 28,
        minDecay = 1,
        maxDecay = 3,
        drawThreshold = 2,
        zones = []
    }) {
        this.pixelSize = pixelSize;
        this.intensidadeBase = Math.min(PALETA.length - 1, baseIntensity);
        this.perdaMinima = minDecay;
        this.faixaDePerda = Math.max(1, maxDecay - minDecay + 1);
        this.limiar = drawThreshold;
        this.zonas = zones.map(zona => {
            const colunas = Math.ceil(zona.width / pixelSize);
            const linhas = Math.ceil((zona.height + flameHeight) / pixelSize);
            return { zona, colunas, linhas, pixels: new Uint8Array(colunas * linhas) };
        });
        this.ativo = false;
    }

    desenhar(ctx, ativo, pausado, deltaMs) {
        if (!ativo) {
            this.ativo = false;
            return;
        }

        if (!this.ativo) {
            this.ativo = true;
            this.acumuladoMs = 0;
            for (const { pixels } of this.zonas) pixels.fill(0);
        }

        if (!pausado) {
            this.acumuladoMs += deltaMs;
            while (this.acumuladoMs >= PASSO_ANIMACAO_MS) {
                this.acumuladoMs -= PASSO_ANIMACAO_MS;
                for (const zona of this.zonas) this.propagar(zona);
            }
        }

        for (const { zona, colunas, linhas, pixels } of this.zonas) {
            const tamanho = this.pixelSize;
            const topo = zona.y + zona.height - linhas * tamanho;
            for (let y = 0; y < linhas; y++) {
                for (let x = 0; x < colunas; x++) {
                    const intensidade = pixels[y * colunas + x];
                    if (intensidade <= this.limiar) continue;
                    ctx.fillStyle = PALETA[intensidade];
                    ctx.fillRect(zona.x + x * tamanho, topo + y * tamanho, tamanho, tamanho);
                }
            }
        }
    }

    propagar({ colunas, linhas, pixels }) {
        const base = (linhas - 1) * colunas;
        for (let x = 0; x < colunas; x++) {
            const variacao = Math.floor(Math.random() * 4);
            pixels[base + x] = Math.random() < 0.08 ? 0 : Math.max(0, this.intensidadeBase - variacao);
        }

        for (let y = 1; y < linhas; y++) {
            for (let x = 0; x < colunas; x++) {
                const intensidade = pixels[y * colunas + x];
                if (intensidade === 0) continue;
                const perda = this.perdaMinima + Math.floor(Math.random() * this.faixaDePerda);
                const deslocamento = Math.floor(Math.random() * 3) - 1;
                const destinoX = Math.max(0, Math.min(colunas - 1, x + deslocamento));
                pixels[(y - 1) * colunas + destinoX] = Math.max(0, intensidade - perda);
            }
        }
    }
}
