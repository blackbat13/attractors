/**
 * Created by blackbat on 06.04.2017.
 */
class BedheadAttractor extends Attractor {
    constructor(canvasId) {
        super(canvasId, ['a', 'b']);
    }

    prepareBeginningValues() {
        this.values = [0.65343, 0.7345345];
    }

    prepareScale() {
        this.scale = this.sizeX / 6;
    }

    draw() {
        requestAnimationFrame(() => this.draw());
        if (this.stop) {
            return;
        }

        this.applyPendingRestart();
        this.animationMode();
        this.beginRenderFrame();
        let xn, yn;
        for (let i = 0; i < this.speed; ++i) {
            xn = Math.sin(this.y * this.x / this.values[1]) * this.y + Math.cos(this.values[0] * this.x - this.y);
            yn = this.x + Math.sin(this.y) / this.values[1];
            this.x = xn;
            this.y = yn;
            const cx = Math.round(this.centerX + this.x * this.scale);
            const cy = Math.round(this.centerY + this.y * this.scale);
            if (!this.trackPoint(this.x, this.y, cx, cy)) {
                continue;
            }

            const val = this.pixels[cx][cy];
            const rgb = this.hex2rgb(this.color);
            rgb[0] -= rgb[0] * val * this.percent > 0 ? rgb[0] * val * this.percent : 0;
            rgb[1] -= rgb[1] * val * this.percent > 0 ? rgb[1] * val * this.percent : 0;
            rgb[2] -= rgb[2] * val * this.percent > 0 ? rgb[2] * val * this.percent : 0;

            this.ctx.fillStyle = `rgba(${rgb[0] * 255},${rgb[1] * 255},${rgb[2] * 255},${this.opacity})`;
            this.ctx.fillRect(cx, cy, 1, 1);

            this.pixels[cx][cy] = this.pixels[cx][cy] < 20 ? this.pixels[cx][cy] + 1 : 0;
        }
        this.finishRenderFrame();
    }

    prepareExamples() {
        this.examples = [
            {
                name: 1,
                values: [0.65343, 0.7345345],
                opacity: 0.05
            },
            {
                name: 2,
                values: [-0.81, -0.92],
                opacity: 0.05
            },
            {
                name: 3,
                values: [-0.64, 0.76],
                opacity: 0.05
            },
            {
                name: 4,
                values: [0.06, 0.98],
                opacity: 0.05
            },
            {
                name: 5,
                values: [-0.67, 0.83],
                opacity: 0.05
            }
        ];
    }
}