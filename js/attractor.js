/**
 * Created by blackbat on 06.04.2017.
 */
class Attractor {

    constructor(canvasId, valuesNames) {
        this.canvasElement = document.getElementById(canvasId);
        this.canvasId = canvasId;
        this.valuesNames = valuesNames;
        this.printInProgress = false;
        this.minPrintButtonLockMs = 3000;
    }

    init() {
        this.prepareVariables();
        this.setSliders();
        this.prepareEvents();
        this.clearPixelsArray();
        this.setStatus(this.getDefaultHelpMessage(), 'info');
        const drawLoop = () => {
            this.draw();
        };
        requestAnimationFrame(drawLoop);
    }

    prepareVariables() {
        const formWidth = document.querySelector('form').offsetWidth;
        this.sizeX = this.canvasElement.offsetWidth;
        this.canvasElement.width = this.sizeX;
        this.drawableWidth = this.sizeX - formWidth;
        this.sizeY = this.canvasElement.offsetHeight;
        this.centerX = this.drawableWidth / 2;
        this.centerY = this.sizeY / 2;
        this.speed = 2000;
        const speedInput = this.getElementById('speedInput');
        if (speedInput) {
            speedInput.value = this.speed;
        }
        this.stop = false;
        this.pixels = [];
        this.percent = 5 / 100;
        this.values = [];
        this.examples = [];
        this.opacity = 0.05;
        this.randomColor = false;
        this.animationModeTime = 0;
        this.animationModeChangeTime = 1000;
        this.prepareRenderHealth();
        this.setBeginningCoordinates();
        this.prepareColors();
        this.prepareScale();
        this.prepareBeginningValues();
        this.prepareExamples();
        this.populateExamples();
        this.prepareCanvas();
        this.prepareNeonColors();
    }

    getElementById(id) {
        const element = document.getElementById(id);
        if (!element) {
            console.warn(`Element with id "${id}" not found`);
        }
        return element;
    }

    prepareColors() {
        this.color = 0xff0000;
        this.backgroundColor = '#000000';
        const bgColorInput = this.getElementById('backgroundColorInput');
        if (bgColorInput) {
            bgColorInput.value = this.backgroundColor;
        }
    }

    prepareScale() {
        console.log('Not implemented');
    }

    prepareBeginningValues() {
        console.log('Not implemented');
    }

    setSliders() {
        this.setSlidersValues();
        this.setSlidersLabelsValues();
        this.setFormulaVariables();
    }

    prepareEvents() {
        this.prepareGuidanceControls();

        const speedInput = this.getElementById('speedInput');
        if (speedInput) {
            speedInput.addEventListener('change', () => {
                this.speed = parseFloat(speedInput.value);
            });
        }

        const colorInput = this.getElementById('colorInput');
        if (colorInput) {
            colorInput.addEventListener('change', () => {
                let tmp = colorInput.value;
                tmp = tmp.replace('#', '');
                tmp = parseInt(tmp, 16);
                this.color = tmp;
                this.animationModeTime = 0;
            });
        }

        const backgroundColorInput = this.getElementById('backgroundColorInput');
        if (backgroundColorInput) {
            backgroundColorInput.addEventListener('change', () => {
                this.backgroundColor = backgroundColorInput.value;
                this.scheduleRestart('Background updated. The attractor will redraw with the new background.');
                this.applyPendingRestart();
                this.animationModeTime = 0;
            });
        }

        for (let i = 0; i < this.valuesNames.length; ++i) {
            const valueName = this.valuesNames[i];
            const input = this.getElementById(`${valueName}Input`);
            if (input) {
                input.addEventListener('input', () => {
                    this.values[i] = parseFloat(input.value);
                    const valueLabel = this.getElementById(`${valueName}Value`);
                    if (valueLabel) {
                        valueLabel.textContent = this.values[i];
                    }
                    document.querySelectorAll(`.${valueName}Var`).forEach(el => {
                        el.textContent = this.values[i];
                    });
                    this.scheduleRestart('Trying new parameters. Some combinations do not produce a visible attractor.');
                    this.animationModeTime = 0;
                });
            }
        }

        const opacityInput = this.getElementById('opacityInput');
        if (opacityInput) {
            opacityInput.addEventListener('input', () => {
                this.opacity = parseFloat(opacityInput.value);
                const opacityValue = this.getElementById('opacityValue');
                if (opacityValue) {
                    opacityValue.textContent = this.opacity;
                }
                this.scheduleRestart('Updated intensity. The attractor will redraw from the beginning.');
                this.animationModeTime = 0;
            });
        }

        const randomColorInput = this.getElementById('randomColorInput');
        if (randomColorInput) {
            randomColorInput.addEventListener('change', () => {
                this.randomColor = !this.randomColor;
            });
        }

        const clearButton = this.getElementById('clearButton');
        clearButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.scheduleRestart('Canvas cleared. Choose an example or move one slider at a time to explore.');
            this.applyPendingRestart();
            this.animationModeTime = 0;
            return false;
        });

        const stopButton = this.getElementById('stopButton');
        stopButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.stop = !this.stop;
            stopButton.textContent = this.stop ? 'Start' : 'Stop';
            return false;
        });

        const examplesSelect = document.querySelector('select[name=examples]');
        examplesSelect.addEventListener('change', () => {
            const selectedIndex = parseInt(examplesSelect.value, 10);
            if (Number.isNaN(selectedIndex)) {
                return;
            }
            this.loadExample(selectedIndex, 'Loaded an example. Move one slider at a time from here.');
            this.animationModeTime = 0;
        });

        const randomExampleButton = this.getElementById('randomExampleButton');
        if (randomExampleButton) {
            randomExampleButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadRandomExample('Loaded a random example. Move one slider at a time from here.');
                return false;
            });
        }

        const printButton = this.getElementById('printButton');
        if (printButton) {
            printButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.handlePrintClick();
                return false;
            });
        }

        document.body.addEventListener('mousemove', () => {
            this.animationModeTime = 0;
        });
    }

    async handlePrintClick() {
        if (this.printInProgress) {
            return false;
        }

        if (!window.desktopPrinter || !window.desktopPrinter.printCanvas) {
            alert('Printing is available only in the desktop app.');
            return false;
        }

        this.printInProgress = true;
        const startTime = Date.now();
        const printButton = this.getElementById('printButton');
        printButton.disabled = true;
        printButton.textContent = 'Please wait...';

        try {
            const dataUrl = this.canvas.toDataURL('image/png');
            const result = await window.desktopPrinter.printCanvas(dataUrl);
            if (!result.ok) {
                alert(result.message || 'Printing failed.');
            } else {
                alert(`Image saved and sent to printer tool:\n${result.filePath}`);
            }
        } catch (error) {
            alert(`Printing failed: ${error.message}`);
        } finally {
            const elapsedMs = Date.now() - startTime;
            const waitMs = Math.max(0, this.minPrintButtonLockMs - elapsedMs);
            setTimeout(() => {
                this.printInProgress = false;
                printButton.disabled = false;
                printButton.textContent = 'Print';
            }, waitMs);
        }

        return false;
    }

    prepareRenderHealth() {
        this.renderHealth = {
            visiblePointsThisFrame: 0,
            offscreenPointsThisFrame: 0,
            nonFinitePointsThisFrame: 0,
            totalIterationsThisFrame: 0,
            consecutiveInvisibleFrames: 0,
            invisibleFrameThreshold: 30
        };
        this.pendingRestart = false;
        this.awaitingVisibleFrame = false;
        this.currentStatusTone = 'info';
    }

    prepareGuidanceControls() {
        const renderStatus = this.getElementById('renderStatus');
        if (renderStatus) {
            return;
        }

        const guidanceControls = document.createElement('div');
        guidanceControls.className = 'render-status render-status--info';
        guidanceControls.id = 'renderStatus';
        guidanceControls.innerHTML = `
            <strong class="render-status__title">Exploration help</strong>
            <p class="render-status__message" id="renderStatusMessage"></p>
            <div class="render-status__actions">
                <button class="btn btn-outline-primary" id="randomExampleButton" type="button">Load Random Example</button>
            </div>
        `;

        const examplesDiv = document.querySelector('select[name=examples]').closest('div');
        examplesDiv.after(guidanceControls);
    }

    preparePrintControls() {
        if (!document.getElementById('printButton')) {
            const printControls = document.createElement('div');
            printControls.innerHTML = '<button class="btn btn-lg btn-success" id="printButton">Print</button>';
            const form = document.querySelector('form');
            if (form) {
                form.appendChild(printControls);
            }
        }
    }

    loadExample(index, statusMessage) {
        let selectedExample = this.examples[index];
        if (!selectedExample) {
            return;
        }

        this.values = selectedExample.values.slice();
        this.opacity = selectedExample.opacity;
        this.setSlidersValues();
        this.setSlidersLabelsValues();
        this.setFormulaVariables();
        this.scheduleRestart(statusMessage || 'Loaded an example.');
    }

    loadRandomExample(statusMessage) {
        if (!this.examples.length) {
            return;
        }

        let selectedIndex = Math.floor(Math.random() * this.examples.length);
        const examplesSelect = document.querySelector('select[name=examples]');
        if (examplesSelect) {
            examplesSelect.value = selectedIndex;
        }
        this.loadExample(selectedIndex, statusMessage || 'Loaded a random example.');
    }

    getDefaultHelpMessage() {
        return 'Start from an example, then move one slider at a time. Some parameter combinations do not produce a visible attractor.';
    }

    setStatus(message, tone) {
        const statusTone = tone || 'info';
        this.currentStatusTone = statusTone;
        const renderStatus = this.getElementById('renderStatus');
        if (!renderStatus) {
            return;
        }

        renderStatus.classList.remove('render-status--info', 'render-status--success', 'render-status--warning');
        renderStatus.classList.add(`render-status--${statusTone}`);
        const renderStatusMessage = this.getElementById('renderStatusMessage');
        if (renderStatusMessage) {
            renderStatusMessage.textContent = message;
        }
    }

    scheduleRestart(statusMessage) {
        this.pendingRestart = true;
        this.awaitingVisibleFrame = true;
        this.setStatus(statusMessage || this.getDefaultHelpMessage(), 'info');
    }

    applyPendingRestart() {
        if (!this.pendingRestart) {
            return;
        }

        this.pendingRestart = false;
        this.resetRenderHealth();
        this.clearPixelsArray();
        this.clearCanvas();
        this.setBeginningCoordinates();
    }

    resetRenderHealth() {
        this.renderHealth.visiblePointsThisFrame = 0;
        this.renderHealth.offscreenPointsThisFrame = 0;
        this.renderHealth.nonFinitePointsThisFrame = 0;
        this.renderHealth.totalIterationsThisFrame = 0;
        this.renderHealth.consecutiveInvisibleFrames = 0;
    }

    beginRenderFrame() {
        this.renderHealth.visiblePointsThisFrame = 0;
        this.renderHealth.offscreenPointsThisFrame = 0;
        this.renderHealth.nonFinitePointsThisFrame = 0;
        this.renderHealth.totalIterationsThisFrame = 0;
    }

    trackPoint(x, y, cx, cy) {
        this.renderHealth.totalIterationsThisFrame += 1;

        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(cx) || !Number.isFinite(cy)) {
            this.renderHealth.nonFinitePointsThisFrame += 1;
            return false;
        }

        if (cx < 0 || cy < 0 || cx > this.drawableWidth || cy > this.sizeY) {
            this.renderHealth.offscreenPointsThisFrame += 1;
            return false;
        }

        this.renderHealth.visiblePointsThisFrame += 1;
        return true;
    }

    finishRenderFrame() {
        if (this.renderHealth.visiblePointsThisFrame > 0) {
            this.renderHealth.consecutiveInvisibleFrames = 0;

            if (this.awaitingVisibleFrame || this.currentStatusTone === 'warning') {
                this.awaitingVisibleFrame = false;
                this.setStatus('Drawing again. Keep exploring one slider at a time.', 'success');
            }
            return;
        }

        this.renderHealth.consecutiveInvisibleFrames += 1;
        if (this.renderHealth.consecutiveInvisibleFrames < this.renderHealth.invisibleFrameThreshold) {
            return;
        }

        this.awaitingVisibleFrame = false;
        this.setStatus(this.buildInvisibleStateMessage(), 'warning');
    }

    buildInvisibleStateMessage() {
        if (this.renderHealth.nonFinitePointsThisFrame > 0) {
            return 'These parameters blow up numerically, so the formula is not producing drawable points. Load a random example or move back toward a simpler setting.';
        }

        if (this.renderHealth.offscreenPointsThisFrame === this.renderHealth.totalIterationsThisFrame && this.renderHealth.totalIterationsThisFrame > 0) {
            return 'These parameters send the orbit off the canvas, so nothing visible is being plotted. Load a random example or move back toward a simpler setting.';
        }

        return 'These parameters are not producing a visible attractor right now. Load a random example or move back toward a simpler setting.';
    }

    setBeginningCoordinates() {
        this.x = 0;
        this.y = 0;
    }

    setFormulaVariables() {
        for (let i = 0; i < this.valuesNames.length; ++i) {
            document.querySelectorAll(`.${this.valuesNames[i]}Var`).forEach(el => {
                el.textContent = this.values[i];
            });
        }
    }

    setSlidersLabelsValues() {
        for (let i = 0; i < this.valuesNames.length; ++i) {
            const valueLabel = this.getElementById(`${this.valuesNames[i]}Value`);
            if (valueLabel) {
                valueLabel.textContent = this.values[i];
            }
        }
        const opacityValue = this.getElementById('opacityValue');
        if (opacityValue) {
            opacityValue.textContent = this.opacity;
        }
    }

    setSlidersValues() {
        for (let i = 0; i < this.valuesNames.length; ++i) {
            const input = this.getElementById(`${this.valuesNames[i]}Input`);
            if (input) {
                input.value = this.values[i];
            }
        }
        const opacityInput = this.getElementById('opacityInput');
        if (opacityInput) {
            opacityInput.value = this.opacity;
        }
    }

    clearPixelsArray() {
        for (let i = 0; i <= this.sizeX; ++i) {
            this.pixels[i] = [];
            for (let j = 0; j <= this.sizeY; ++j) {
                this.pixels[i][j] = 0;
            }
        }
    }

    prepareCanvas() {
        this.canvas = document.getElementById(this.canvasId);
        this.canvas.width = this.sizeX;
        this.canvas.height = this.sizeY;
        this.ctx = this.canvas.getContext('2d');
        this.clearCanvas();
    }

    prepareNeonColors() {
        this.neonColors = [0xFF355E, 0xFD5B78, 0xFF6037, 0xFF9966, 0xFF9933, 0xFFCC33, 0xFFFF66, 0xFFFF66, 0xCCFF00, 0x66FF66, 0xAAF0D1, 0x50BFE6, 0xFF6EFF, 0xEE34D2, 0xFF00CC, 0xFF00CC];
        this.neonColorIndex = 0;
    }

    changeNeonColor() {
        this.neonColorIndex += 1;
        this.neonColorIndex %= this.neonColors.length;
        this.color = this.neonColors[this.neonColorIndex];
    }

    clearCanvas() {
        this.ctx.fillStyle = this.backgroundColor;
        this.ctx.fillRect(0, 0, this.sizeX, this.sizeY);
        this.image = this.ctx.getImageData(0, 0, this.sizeX, this.sizeY);
    }

    animationMode() {
        this.animationModeTime += 1;
        if (this.animationModeTime < this.animationModeChangeTime) {
            return;
        }

        this.animationModeTime = 0;
        this.color = this.neonColors[Math.round(Math.random() * this.neonColors.length)];
        const colorInput = document.getElementById('colorInput');
        if (colorInput) {
            colorInput.value = this.hex2str(this.color);
        }
        this.loadRandomExample();
        this.applyPendingRestart();
    }

    draw() {
        requestAnimationFrame(() => this.draw());
    }

    fillPixel(x, y, r, g, b, a) {
        let index = (y * this.sizeX + x) * 4;
        this.image.data[index] = r;
        this.image.data[index + 1] = g;
        this.image.data[index + 2] = b;
        this.image.data[index + 3] = a;
    }

    hex2str(color) {
        if (typeof color === 'number') {
            color = '#' + ('00000' + (color | 0).toString(16)).substr(-6);
        }

        return color;
    }

    hex2rgb(hex) {
        let rgb = [];
        rgb[0] = (hex >> 16 & 255) / 255;
        rgb[1] = (hex >> 8 & 255) / 255;
        rgb[2] = (255 & hex) / 255;
        return rgb;
    }

    sgn(a) {
        if (a < 0) {
            return -1;
        } else if (a > 0) {
            return 1;
        } else {
            return 0;
        }
    }

    prepareExamples() {
        console.log('Not implemented');
    }

    getExampleLabel(example, index) {
        if (!example) {
            return `Example ${index + 1}`;
        }

        const hasNumericName = typeof example.name === 'number' || /^\d+$/.test(String(example.name || ''));
        if (!hasNumericName && example.name) {
            return example.name;
        }

        if (!Array.isArray(example.values) || !example.values.length) {
            return `Example ${index + 1}`;
        }

        return this.valuesNames.map((valueName, valueIndex) => {
            const value = example.values[valueIndex];
            return `${valueName.toUpperCase()}=${value}`;
        }).join(', ');
    }

    populateExamples() {
        const select = document.querySelector('select[name=examples]');
        for (let i = 0; i < this.examples.length; ++i) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = this.getExampleLabel(this.examples[i], i);
            select.appendChild(option);
        }
    }
}