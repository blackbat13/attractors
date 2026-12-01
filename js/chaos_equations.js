/**
 * Created by blackbat on 06.04.2017.
 */
class ChaosEquations extends Attractor {
    constructor(canvasId) {
        super(canvasId, ['a', 'b', 'c', 'd']);
        this.t = 0;
        this.timeChange = 0.000001;
    }

    prepareBeginningValues() {
        this.values = [-1.4, 1.6, 1.0, 0.7];
    }

    prepareScale() {
        this.scale = 500;
    }

    prepareCoordinates() {
        this.x = Math.random();
        this.y = Math.random();
    }

    draw() {
        requestAnimationFrame(() => this.draw());
        if (this.stop) {
            return;
        }

        this.applyPendingRestart();
        this.beginRenderFrame();
        let xn, yn;
        for (let i = 0; i < this.speed; ++i) {
            this.t += this.timeChange;
            xn = (-1 * this.t * this.t) - (this.x * this.y) + this.t;
            yn = (-1 * this.x * this.y) + (this.x * this.t) + this.y + this.t;
            this.x = xn;
            this.y = yn;
            const cx = Math.round(this.centerX + (this.x * this.scale));
            const cy = Math.round(this.centerY + (this.y * this.scale));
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
                name: '1',
                values: [-1.4, 1.6, 1.0, 0.7],
                opacity: 0.05
            },
            {
                name: '2',
                values: [1.6, -0.6, -1.2, 1.6],
                opacity: 0.05
            },
            {
                name: '3',
                values: [1.7, 1.7, 0.6, 1.2],
                opacity: 0.05
            },
            {
                name: '4',
                values: [1.5, -1.8, 1.6, 0.9],
                opacity: 0.05
            },
            {
                name: '5',
                values: [-1.7, 1.3, -0.1, -1.2],
                opacity: 0.05
            },
            {
                name: '6',
                values: [-1.7, 1.8, -1.9, -0.4],
                opacity: 0.05
            },
            {
                name: '7',
                values: [-1.8, -2.0, -0.5, -0.9],
                opacity: 0.05
            },
            {
                name: '8',
                values: [1.7, 1.2, -0.4, 1.3],
                opacity: 0.05
            },
            {
                name: '9',
                values: [1.5, -1.8, 1.6, 2],
                opacity: 0.05
            },
            {
                name: '10',
                values: [-2.0, -2.0, -0.7, -1.3],
                opacity: 0.05
            }
        ];
    }
}