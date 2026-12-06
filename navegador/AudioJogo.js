function criarSom(caminho, volume) {
    const som = new Audio(caminho);
    som.volume = volume;
    return som;
}

export class AudioJogo {
    constructor(doc) {
        this.doc = doc;
        this.musica = criarSom('assets/sounds/background.mp3', 0.3);
        this.musica.loop = true;
        this.musicaAtiva = true;
        this.pulo = criarSom('assets/sounds/jump.wav', 0.1);
        this.interacao = criarSom('assets/sounds/coin.wav', 0.1);
        this.botoes = [...doc.querySelectorAll('.btn-musica')];

        for (const botao of this.botoes) botao.addEventListener('click', () => this.alternarMusica());
        this.liberarMusica = () => this.tentarTocarMusica();
        doc.addEventListener('click', this.liberarMusica);
        doc.addEventListener('keydown', this.liberarMusica);
        this.tentarTocarMusica();
    }

    tentarTocarMusica() {
        if (!this.musicaAtiva || !this.musica.paused) return;
        this.musica.play().then(() => {
            this.doc.removeEventListener('click', this.liberarMusica);
            this.doc.removeEventListener('keydown', this.liberarMusica);
        }).catch(() => {
            // Se o navegador bloquear o autoplay, a próxima interação pode liberá-lo.
        });
    }

    alternarMusica() {
        this.musicaAtiva = !this.musicaAtiva;
        if (this.musicaAtiva) this.tentarTocarMusica();
        else this.musica.pause();

        for (const botao of this.botoes) {
            botao.textContent = this.musicaAtiva ? '🔊 Música: ligada' : '🔇 Música: desligada';
            botao.setAttribute('aria-pressed', String(this.musicaAtiva));
        }
    }

    tocarEfeito(som) {
        som.currentTime = 0;
        som.play().catch(() => {});
    }

    tocarPulo() {
        this.tocarEfeito(this.pulo);
    }

    tocarInteracao() {
        this.tocarEfeito(this.interacao);
    }
}
