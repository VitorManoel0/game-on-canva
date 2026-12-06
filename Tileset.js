export class Tileset {
    constructor(imagemSrc, larguraTile, alturaTile) {
        this.imagem = new Image();
        this.imagem.src = imagemSrc;
        this.larguraTile = larguraTile;
        this.alturaTile = alturaTile;
    }
    
    desenharTile(ctx, indiceTile, x, y, escala = 1) {
        const tilesPorLinha = Math.floor(this.imagem.naturalWidth / this.larguraTile);
        if (!tilesPorLinha) return;

        const sx = (indiceTile % tilesPorLinha) * this.larguraTile;
        const sy = Math.floor(indiceTile / tilesPorLinha) * this.alturaTile;
        
        ctx.drawImage(
            this.imagem,
            sx, sy,                           // Posição no tileset
            this.larguraTile, this.alturaTile, // Tamanho do tile
            x, y,                             // Posição no canvas
            this.larguraTile * escala,        // Largura escalada
            this.alturaTile * escala          // Altura escalada
        );
    }
    
}
