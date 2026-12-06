import { Falas } from './regras/Falas.js';
import { desenharRadar } from './navegador/Radar.js';

const PALETA_PADRAO = {
    primary: '#FF1493',
    secondary: '#FF69B4',
    surface: '#FFFFFF',
    panel: '#FFF0F5',
    text: '#333333',
    accentText: '#FFFFFF',
    chartGrid: '#ddd',
    chartAxis: '#999',
    chartFill: 'rgba(255, 105, 180, 0.4)',
    chartStroke: '#FF1493',
    chartPoint: '#FF1493'
};

export class DialogSystem {
    constructor(doc, aoFechar) {
        this.doc = doc;
        this.aoFechar = aoFechar;
        this.paleta = PALETA_PADRAO;
        this.overlay = doc.createElement('div');
        this.overlay.id = 'dialogOverlay';
        this.overlay.className = 'dialog-overlay hidden';
        this.overlay.innerHTML = `
            <div class="dialog-container" role="dialog" aria-modal="true" aria-labelledby="personagemNome">
                <button type="button" class="dialog-close" id="btnFecharDialog" aria-label="Fechar diálogo">✖</button>

                <div class="dialog-content">
                    <div class="dialog-left">
                        <div class="personagem-frame">
                            <img id="personagemImagem" alt="Personagem">
                        </div>
                        <h2 id="personagemNome" class="personagem-nome">Nome</h2>
                    </div>

                    <div class="dialog-right">
                        <div class="dialog-fala-container">
                            <div class="balao-fala">
                                <p id="textoFala" class="texto-fala"></p>
                            </div>
                            <div class="dialog-controls">
                                <button type="button" id="btnAnterior" class="btn-nav" aria-label="Fala anterior">
                                    <span class="btn-nav-icon" aria-hidden="true">←</span>
                                    <span class="btn-nav-text">Anterior</span>
                                </button>
                                <span id="indicadorFala" class="indicador-fala">1/1</span>
                                <button type="button" id="btnProximo" class="btn-nav" aria-label="Próxima fala">
                                    <span class="btn-nav-text">Próximo</span>
                                    <span class="btn-nav-icon" aria-hidden="true">→</span>
                                </button>
                            </div>
                        </div>

                        <div class="atributos-container">
                            <h3 class="atributos-titulo">Atributos</h3>
                            <canvas id="radarChart" width="250" height="250"></canvas>
                        </div>
                    </div>
                </div>
            </div>`;
        doc.body.prepend(this.overlay);

        const obter = id => this.overlay.querySelector('#' + id);
        this.imagem = obter('personagemImagem');
        this.nome = obter('personagemNome');
        this.texto = obter('textoFala');
        this.indicador = obter('indicadorFala');
        this.anterior = obter('btnAnterior');
        this.proximo = obter('btnProximo');
        this.fechar = obter('btnFecharDialog');
        this.radar = obter('radarChart').getContext('2d');

        this.fechar.addEventListener('click', () => this.fecharDialogo());
        this.anterior.addEventListener('click', () => {
            this.falas.voltar();
            this.atualizarFala();
        });
        this.proximo.addEventListener('click', () => {
            this.falas.avancar();
            this.atualizarFala();
        });
        this.overlay.addEventListener('click', evento => {
            if (evento.target === this.overlay) this.fecharDialogo();
        });
        this.overlay.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') this.fecharDialogo();
        });
    }

    aplicarPaleta(paleta) {
        this.paleta = { ...PALETA_PADRAO, ...paleta };
        const estilo = this.doc.documentElement.style;
        for (const cor of ['primary', 'secondary', 'surface', 'panel', 'text']) {
            estilo.setProperty('--dialog-' + cor, this.paleta[cor]);
        }
        estilo.setProperty('--dialog-accent-text', this.paleta.accentText);
    }

    mostrarDialogo({ dados, nome }) {
        this.falas = new Falas(dados.falas);
        this.imagem.src = dados.assetsZoom || dados.assets;
        this.nome.textContent = nome;
        this.atualizarFala();
        desenharRadar(this.radar, dados.atributos, this.paleta);
        this.overlay.classList.remove('hidden');
        this.fechar.focus({ preventScroll: true });
    }

    atualizarFala() {
        this.texto.textContent = this.falas.texto;
        this.indicador.textContent = this.falas.indicador;
        this.anterior.disabled = !this.falas.podeVoltar;
        this.proximo.disabled = !this.falas.podeAvancar;
    }

    fecharDialogo() {
        this.overlay.classList.add('hidden');
        this.aoFechar();
    }
}
