import { COL, drawMascot, drawPeeker, drawPile, makeGrain, PALETTES } from './snowDraw';

// Neve che si deposita sugli elementi segnati con data-snow (vedi snowSurface.ts).
// Ogni superficie ha una fila di colonne con la propria altezza di neve, in coordinate
// dell'elemento: cosi' la neve segue la scheda quando si scorre.

const FLAKES = 80;
const MAX_POWDER = 280;
const GRAVITY = 520;
const FAST_SCROLL = 1500; // px/s oltre i quali le schede perdono neve

export interface Surface {
    el: HTMLElement | null; // null = terreno in fondo alla schermata
    mascot: boolean;
    x: number;
    y: number;
    w: number;
    h: number;
    height: Float32Array; // neve presente
    base: Float32Array; // profilo dell'elemento (angoli arrotondati)
    cap: Float32Array; // neve massima
    drip: Float32Array; // quanto la neve sborda sotto il filo superiore
}

interface Flake {
    x: number;
    y: number;
    r: number;
    speed: number;
    phase: number;
    push: number; // spinta laterale data dal dito
    target: Surface | null;
}

interface Powder {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    life: number;
    source: Surface | null;
}

export interface MascotState {
    grow: number; // 0 = sotto la neve, 1 = in piedi
    jump: number; // altezza del salto
    jumpV: number;
    disc: number; // 0 = disco in testa, 0..1 = in volo
    look: number; // -1..1 verso il dito
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
};
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

const MAX_DEPTH: Record<string, number> = { card: 17, step: 6, ground: 34 };

export class SnowEngine {
    private ctx: CanvasRenderingContext2D;
    private grain: CanvasPattern | null;
    private surfaces: Surface[] = [];
    private ground: Surface | null = null;
    private flakes: Flake[] = [];
    private powder: Powder[] = [];
    private W = 0;
    private H = 0;
    private raf = 0;
    private last = 0;
    private time = 0;
    private dark = false;
    private lastScroll = -10;
    private pointer = { x: 0, y: 0, t: 0, known: false };
    private mascot: MascotState = { grow: 0, jump: 0, jumpV: 0, disc: 0, look: 0 };
    private peek = 0;
    private duckUntil = 4;
    private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    constructor(private canvas: HTMLCanvasElement, private root: HTMLElement) {
        this.ctx = canvas.getContext('2d')!;
        this.grain = makeGrain(this.ctx);
        window.addEventListener('pointerdown', this.onDown, { passive: true });
        window.addEventListener('pointermove', this.onMove, { passive: true });
        // Durante lo scorrimento col dito il browser annulla i pointermove: restano i touchmove
        window.addEventListener('touchmove', this.onTouch, { passive: true });
    }

    destroy() {
        this.stop();
        window.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointermove', this.onMove);
        window.removeEventListener('touchmove', this.onTouch);
    }

    setDark(dark: boolean) {
        this.dark = dark;
    }

    start() {
        if (this.raf) return;
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }

    stop() {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
    }

    /** Porta tutte le superfici alla frazione indicata della neve massima */
    fill(amount: number) {
        for (const s of this.all()) {
            for (let i = 0; i < s.height.length; i++) s.height[i] = s.cap[i] * amount;
        }
    }

    private all(): Surface[] {
        return this.ground ? [...this.surfaces, this.ground] : this.surfaces;
    }

    private frame = (now: number) => {
        const dt = clamp((now - this.last) / 1000, 0.001, 1 / 24);
        this.last = now;
        this.time += dt;
        this.measure(dt);
        if (this.W > 0) {
            this.stepFlakes(dt);
            this.stepPowder(dt);
            for (const s of this.all()) this.settle(s);
            this.stepCharacters(dt);
            this.draw();
        }
        this.raf = requestAnimationFrame(this.frame);
    };

    // ---------- Superfici ----------

    private measure(dt: number) {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width !== this.W || rect.height !== this.H) this.resize(rect.width, rect.height);

        const found = Array.from(this.root.querySelectorAll<HTMLElement>('[data-snow]'));
        const next: Surface[] = [];
        let moved = 0;
        for (const el of found) {
            const r = el.getBoundingClientRect();
            if (r.width < 20) continue;
            const y = r.top - rect.top;
            let s = this.surfaces.find(o => o.el === el);
            if (!s || Math.abs(s.w - r.width) > 1) {
                s = this.build(el, r.width, el.dataset.snow || 'card', s);
                s.y = y;
            }
            const dy = y - s.y;
            if (Math.abs(dy) > Math.abs(moved)) moved = dy;
            s.x = r.left - rect.left;
            s.y = y;
            s.h = r.height;
            next.push(s);
        }
        this.surfaces = next;

        if (Math.abs(moved) > 0.5) {
            this.lastScroll = this.time;
            for (const f of this.flakes) f.y += moved * 0.5;
            if (Math.abs(moved) / dt > FAST_SCROLL) {
                for (const s of next) if (this.visible(s)) this.shed(s, 0.02, 2, -Math.sign(moved) * 60);
            }
        }
    }

    private resize(w: number, h: number) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const widthChanged = w !== this.W;
        this.W = w;
        this.H = h;
        if (w === 0) return;
        if (!this.ground || widthChanged) this.ground = this.build(null, w, 'ground', this.ground ?? undefined);
        this.ground.y = h;
        if (this.flakes.length === 0 && !this.reduced) {
            this.flakes = Array.from({ length: FLAKES }, () => this.spawn(rand(-h * 0.3, h * 0.9)));
        }
    }

    private build(el: HTMLElement | null, w: number, kind: string, old?: Surface): Surface {
        const n = Math.ceil(w / COL) + 1;
        const height = new Float32Array(n);
        const base = new Float32Array(n);
        const cap = new Float32Array(n);
        const drip = new Float32Array(n);
        const max = MAX_DEPTH[kind] ?? MAX_DEPTH.card;
        const radius = el ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 : 0;
        const seed = Math.random() * 100;

        for (let i = 0; i < n; i++) {
            const x = Math.min(i * COL, w);
            const edge = Math.min(x, w - x);
            if (edge < radius) base[i] = radius - Math.sqrt(Math.max(0, radius ** 2 - (radius - edge) ** 2));

            const lumps =
                0.5 + 0.28 * Math.sin(x / 47 + seed) + 0.16 * Math.sin(x / 21 + seed * 2.3) + 0.06 * Math.sin(x / 9 + seed);
            // Verso gli angoli la neve si assottiglia
            const taper = el ? smooth((edge - 2) / (kind === 'step' ? 12 : 30)) : 1;
            cap[i] = max * (0.55 + 0.45 * clamp(lumps, 0, 1)) * taper;

            const wave = Math.sin(x / 13 + seed) + 0.7 * Math.sin(x / 7.3 + seed * 1.7);
            drip[i] = el ? (kind === 'step' ? 1.5 : 2.5 + Math.max(0, wave) * 2.6) * taper : 0;

            const oldH = old ? old.height[Math.round((i / (n - 1)) * (old.height.length - 1))] : undefined;
            // Un velo c'e' gia' all'apertura, il resto si accumula
            height[i] = oldH ?? cap[i] * (this.reduced ? 0.9 : 0.2);
        }
        return { el, mascot: el?.dataset.snowMascot === 'true', x: 0, y: 0, w, h: 0, height, base, cap, drip };
    }

    private visible(s: Surface) {
        return !s.el || (s.y > -10 && s.y < this.H - 10);
    }

    /** Quota (y) della cima della neve in un punto, oppure null se fuori dalla superficie */
    private topAt(s: Surface, x: number): number | null {
        const i = Math.round((x - s.x) / COL);
        if (i < 0 || i >= s.height.length) return null;
        return s.y + s.base[i] - s.height[i];
    }

    private deposit(s: Surface, x: number, amount: number, sigma: number) {
        const c = (x - s.x) / COL;
        const span = Math.ceil((sigma * 2.5) / COL);
        for (let i = Math.max(0, Math.floor(c) - span); i <= Math.min(s.height.length - 1, Math.ceil(c) + span); i++) {
            const d = ((i - c) * COL) / sigma;
            s.height[i] = Math.min(s.cap[i], s.height[i] + amount * Math.exp(-0.5 * d * d));
        }
    }

    /** La neve troppo ripida scivola verso le colonne vicine */
    private settle(s: Surface) {
        const h = s.height;
        for (let i = 0; i < h.length - 1; i++) {
            const diff = h[i] - h[i + 1];
            const excess = Math.abs(diff) - 1.8;
            if (excess <= 0) continue;
            const q = excess * 0.12 * Math.sign(diff);
            h[i] -= q;
            h[i + 1] += q;
        }
    }

    /** Fa cadere una parte della neve di una superficie */
    private shed(s: Surface, fraction: number, count: number, vy: number) {
        for (let k = 0; k < count; k++) {
            const i = Math.floor(Math.random() * s.height.length);
            if (s.height[i] < 1) continue;
            this.puff(s.x + i * COL, s.y + s.base[i] - s.height[i] * Math.random(), rand(-70, 70), vy + rand(-60, 30), s);
        }
        for (let i = 0; i < s.height.length; i++) s.height[i] *= 1 - fraction;
    }

    // ---------- Fiocchi e polvere ----------

    private spawn(y = rand(-60, -8)): Flake {
        const pool = this.all().filter(s => this.visible(s) && s.y > y);
        return {
            x: rand(-10, this.W + 10),
            y,
            r: Math.random() < 0.15 ? rand(2.4, 3.4) : rand(1, 2.2),
            speed: rand(45, 95),
            phase: rand(0, 6.28),
            push: 0,
            // Le schede sono larghe quanto lo schermo: ogni fiocco sceglie dove posarsi,
            // altrimenti si fermerebbero tutti sulla prima
            target: pool.length ? pool[Math.floor(Math.random() * pool.length)] : null,
        };
    }

    private stepFlakes(dt: number) {
        const wind = Math.sin(this.time * 0.25) * 12 + Math.sin(this.time * 0.9) * 5;
        for (let i = 0; i < this.flakes.length; i++) {
            const f = this.flakes[i];
            f.push *= 1 - 1.5 * dt;
            f.x += (wind + Math.sin(this.time * 1.4 + f.phase) * 14 + f.push) * dt;
            f.y += f.speed * dt;

            const top = f.target && this.topAt(f.target, f.x);
            if (f.target && top !== null && f.y >= top) {
                if (f.y < top + 24) {
                    this.deposit(f.target, f.x, 0.9 + f.r * 0.5, 13);
                    this.flakes[i] = this.spawn();
                    continue;
                }
                f.target = this.ground;
            }
            if (f.y > this.H + 10 || f.y < -this.H) this.flakes[i] = this.spawn();
        }
    }

    private puff(x: number, y: number, vx: number, vy: number, source: Surface | null) {
        if (this.powder.length >= MAX_POWDER || this.reduced) return;
        this.powder.push({ x, y, vx, vy, r: rand(0.9, 2.8), life: 2.2, source });
    }

    private stepPowder(dt: number) {
        const surfaces = this.all();
        this.powder = this.powder.filter(p => {
            const before = p.y;
            p.vy += GRAVITY * dt;
            p.vx *= 1 - 1.2 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.vy > 0) {
                for (const s of surfaces) {
                    if (s === p.source) continue;
                    const top = this.topAt(s, p.x);
                    if (top !== null && before <= top + 2 && p.y >= top) {
                        this.deposit(s, p.x, p.r * 0.35, 9);
                        return false;
                    }
                }
            }
            return p.life > 0 && p.y < this.H + 10;
        });
    }

    // ---------- Dito e mouse ----------

    private local(clientX: number, clientY: number) {
        const r = this.canvas.getBoundingClientRect();
        return { x: clientX - r.left, y: clientY - r.top };
    }

    private onDown = (e: PointerEvent) => {
        if (!this.raf || !this.root.contains(e.target as Node)) return;
        const { x, y } = this.local(e.clientX, e.clientY);
        this.pointer = { x, y, t: performance.now(), known: true };

        const host = this.surfaces.find(s => s.mascot);
        if (host && this.mascot.grow > 0.6) {
            const m = this.mascotSpot(host);
            if (Math.abs(x - m.x) < 24 && y < m.y + 4 && y > m.y - 62) {
                this.mascot.jumpV = 210;
                this.mascot.disc = 0.001;
                for (let k = 0; k < 10; k++) this.puff(m.x + rand(-12, 12), m.y - 4, rand(-90, 90), rand(-150, -40), host);
                return;
            }
        }
        if (this.peek > 0.4 && Math.abs(x - this.peekerX()) < 30 && y > this.H - 85) {
            this.duckUntil = this.time + 5;
            for (let k = 0; k < 12; k++) this.puff(this.peekerX() + rand(-16, 16), this.H - 34, rand(-90, 90), rand(-190, -60), this.ground);
            return;
        }
        const hit = this.surfaces.find(s => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
        if (hit) this.shed(hit, 0.6, Math.round(hit.w / 5), -40);
    };

    private onMove = (e: PointerEvent) => this.sweep(e.clientX, e.clientY);

    private onTouch = (e: TouchEvent) => {
        const t = e.touches[0];
        if (t) this.sweep(t.clientX, t.clientY);
    };

    /** Il dito che passa spazza via la neve e smuove i fiocchi vicini */
    private sweep(clientX: number, clientY: number) {
        if (!this.raf) return;
        const { x, y } = this.local(clientX, clientY);
        const now = performance.now();
        const dt = clamp((now - this.pointer.t) / 1000, 0.008, 0.1);
        const vx = this.pointer.known ? clamp((x - this.pointer.x) / dt, -900, 900) : 0;
        const vy = this.pointer.known ? clamp((y - this.pointer.y) / dt, -900, 900) : 0;
        const from = this.pointer.known && now - this.pointer.t < 100 ? this.pointer : { x, y };
        this.pointer = { x, y, t: now, known: true };

        for (const f of this.flakes) {
            const d = Math.hypot(f.x - x, f.y - y);
            if (d < 70) f.push = clamp(f.push + vx * 0.25 * (1 - d / 70), -220, 220);
        }
        if (Math.hypot(vx, vy) < 40) return;
        // Un gesto veloce manda pochi eventi: si percorre tutto il tratto, non solo l'arrivo
        const steps = clamp(Math.ceil(Math.hypot(x - from.x, y - from.y) / 12), 1, 30);
        for (let k = 1; k <= steps; k++) {
            this.dig(from.x + ((x - from.x) * k) / steps, from.y + ((y - from.y) * k) / steps, vx, vy);
        }
    }

    private dig(x: number, y: number, vx: number, vy: number) {
        for (const s of this.all()) {
            const top = this.topAt(s, x);
            if (top === null) continue;
            const i = Math.round((x - s.x) / COL);
            const depth = s.height[i];
            if (depth < 1.5 || y < top - 8 || y > top + depth + 10) continue;
            for (let k = -6; k <= 6; k++) {
                const j = i + k;
                if (j < 0 || j >= s.height.length) continue;
                s.height[j] *= 1 - 0.55 * Math.exp(-(k * k) / 14);
            }
            for (let k = 0; k < 4; k++) {
                this.puff(x + rand(-10, 10), top, vx * rand(0.15, 0.45), Math.min(vy * 0.2, 0) - rand(40, 150), s);
            }
        }
    }

    // ---------- Pupazzi ----------

    private mascotSpot(s: Surface) {
        const i = Math.round((s.w * 0.13) / COL);
        return { x: s.x + i * COL, y: s.y + s.base[i] - s.height[i] * 0.55, depth: s.height[i] };
    }

    private peekerX() {
        return this.W * 0.83;
    }

    private stepCharacters(dt: number) {
        const m = this.mascot;
        const host = this.surfaces.find(s => s.mascot);
        if (host) {
            const spot = this.mascotSpot(host);
            // Senza neve sotto i piedi il pupazzo crolla, poi si riforma
            const wants = spot.depth > (m.grow > 0.5 ? 3 : 7) ? 1 : 0;
            if (!wants && m.grow > 0.9) {
                for (let k = 0; k < 26; k++) this.puff(spot.x + rand(-13, 13), spot.y - rand(4, 46), rand(-80, 80), rand(-90, 20), host);
                m.grow = 0.35;
            }
            m.grow += (wants - m.grow) * Math.min(1, dt * (wants ? 1.6 : 7));
            const look = this.pointer.known ? clamp((this.pointer.x - spot.x) / 120, -1, 1) : 0.4;
            m.look += (look - m.look) * Math.min(1, dt * 5);
        }
        if (m.jumpV !== 0 || m.jump > 0) {
            m.jumpV -= 720 * dt;
            m.jump += m.jumpV * dt;
            if (m.jump <= 0) {
                m.jump = 0;
                m.jumpV = 0;
            }
        }
        if (m.disc > 0) {
            m.disc += dt / 1.3;
            if (m.disc >= 1) m.disc = 0;
        }
        // Chi sbircia dal fondo si nasconde mentre si scorre
        const out = this.time > this.duckUntil && this.time - this.lastScroll > 1.2 ? 1 : 0;
        this.peek += (out - this.peek) * Math.min(1, dt * (out ? 2.2 : 9));
    }

    // ---------- Disegno ----------

    private draw() {
        const { ctx } = this;
        const pal = this.dark ? PALETTES.dark : PALETTES.light;
        ctx.clearRect(0, 0, this.W, this.H);

        for (const s of this.surfaces) {
            if (s.y < -20 || s.y > this.H + 70) continue;
            if (s.mascot && this.mascot.grow > 0.02) {
                const spot = this.mascotSpot(s);
                drawMascot(ctx, spot.x, spot.y, this.mascot, pal, this.time);
            }
            drawPile(ctx, s, pal, this.grain);
        }

        ctx.fillStyle = pal.flake;
        for (const f of this.flakes) {
            ctx.globalAlpha = f.r > 2.3 ? 0.95 : 0.7;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, 6.29);
            ctx.fill();
        }
        ctx.fillStyle = pal.powder;
        for (const p of this.powder) {
            ctx.globalAlpha = clamp(p.life * 2, 0, 1);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 6.29);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (this.ground) {
            const x = this.peekerX();
            const top = this.topAt(this.ground, x) ?? this.H;
            if (this.peek > 0.02) drawPeeker(ctx, x, top, this.peek, pal, this.time);
            drawPile(ctx, this.ground, pal, this.grain);
        }
    }
}
