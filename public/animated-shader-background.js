/**
 * Animated Shader Background
 * A vanilla JavaScript component using Three.js for an aurora-like shader effect
 */

class AnimatedShaderBackground {
    static shouldDisableShader() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isMobileViewport = window.matchMedia('(max-width: 768px)').matches;
        const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const saveDataEnabled = Boolean(connection && connection.saveData);
        const slowConnection = Boolean(connection && /(^|\b)(slow-2g|2g|3g)(\b|$)/i.test(connection.effectiveType || ''));
        const lowMemoryDevice = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
        const lowCpuDevice = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;

        return prefersReducedMotion
            || isMobileViewport
            || isCoarsePointer
            || saveDataEnabled
            || slowConnection
            || lowMemoryDevice
            || lowCpuDevice;
    }

    constructor(containerSelector = '#grid-container') {
        this.container = document.querySelector(containerSelector);
        if (!this.container) {
            console.error('Container not found:', containerSelector);
            return;
        }

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.material = null;
        this.animationFrameId = null;
        this.clock = 0;

        this.init();
    }

    init() {
        if (AnimatedShaderBackground.shouldDisableShader() || typeof THREE === 'undefined') {
            this.container.classList.add('shader-fallback');
            return;
        }

        // Setup Three.js scene
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        this.renderer.setClearColor(0x0a0e27, 1);

        // Remove existing grid background if present
        while (this.container.firstChild) {
            this.container.removeChild(this.container.firstChild);
        }
        this.container.appendChild(this.renderer.domElement);

        // Create shader material
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                iTime: { value: 0 },
                iResolution: { value: new THREE.Vector2(this.container.clientWidth, this.container.clientHeight) }
            },
            vertexShader: this.getVertexShader(),
            fragmentShader: this.getFragmentShader()
        });

        // Create geometry and mesh
        const geometry = new THREE.PlaneGeometry(2, 2);
        const mesh = new THREE.Mesh(geometry, this.material);
        this.scene.add(mesh);

        // Start animation loop
        this.animate();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    getVertexShader() {
        return `
            void main() {
                gl_Position = vec4(position, 1.0);
            }
        `;
    }

    getFragmentShader() {
        return `
            uniform float iTime;
            uniform vec2 iResolution;

            #define NUM_OCTAVES 3

            float rand(vec2 n) {
                return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
            }

            float noise(vec2 p) {
                vec2 ip = floor(p);
                vec2 u = fract(p);
                u = u*u*(3.0-2.0*u);

                float res = mix(
                    mix(rand(ip), rand(ip + vec2(1.0, 0.0)), u.x),
                    mix(rand(ip + vec2(0.0, 1.0)), rand(ip + vec2(1.0, 1.0)), u.x), u.y);
                return res * res;
            }

            float fbm(vec2 x) {
                float v = 0.0;
                float a = 0.3;
                vec2 shift = vec2(100);
                mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
                for (int i = 0; i < NUM_OCTAVES; ++i) {
                    v += a * noise(x);
                    x = rot * x * 2.0 + shift;
                    a *= 0.4;
                }
                return v;
            }

            void main() {
                vec2 shake = vec2(sin(iTime * 1.2) * 0.005, cos(iTime * 2.1) * 0.005);
                vec2 p = ((gl_FragCoord.xy + shake * iResolution.xy) - iResolution.xy * 0.5) / iResolution.y * mat2(6.0, -4.0, 4.0, 6.0);
                vec2 v;
                vec4 o = vec4(0.0);

                float f = 2.0 + fbm(p + vec2(iTime * 5.0, 0.0)) * 0.5;

                for (float i = 0.0; i < 35.0; i++) {
                    v = p + cos(i * i + (iTime + p.x * 0.08) * 0.025 + i * vec2(13.0, 11.0)) * 3.5 + vec2(sin(iTime * 3.0 + i) * 0.003, cos(iTime * 3.5 - i) * 0.003);
                    float tailNoise = fbm(v + vec2(iTime * 0.5, i)) * 0.3 * (1.0 - (i / 35.0));
                    vec4 auroraColors = vec4(
                        0.1 + 0.3 * sin(i * 0.2 + iTime * 0.4),
                        0.3 + 0.5 * cos(i * 0.3 + iTime * 0.5),
                        0.7 + 0.3 * sin(i * 0.4 + iTime * 0.3),
                        1.0
                    );
                    vec4 currentContribution = auroraColors * exp(sin(i * i + iTime * 0.8)) / length(max(v, vec2(v.x * f * 0.015, v.y * 1.5)));
                    float thinnessFactor = smoothstep(0.0, 1.0, i / 35.0) * 0.6;
                    o += currentContribution * (1.0 + tailNoise * 0.8) * thinnessFactor;
                }

                o = tanh(pow(o / 100.0, vec4(1.6)));
                gl_FragColor = o * 1.5;
            }
        `;
    }

    animate = () => {
        this.material.uniforms.iTime.value += 0.016;
        this.renderer.render(this.scene, this.camera);
        this.animationFrameId = requestAnimationFrame(this.animate);
    }

    onWindowResize = () => {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.renderer.setSize(width, height);
        this.material.uniforms.iResolution.value.set(width, height);
    }

    dispose() {
        cancelAnimationFrame(this.animationFrameId);
        window.removeEventListener('resize', this.onWindowResize);
        this.renderer.dispose();
        this.material.dispose();
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AnimatedShaderBackground('#grid-container');
});
