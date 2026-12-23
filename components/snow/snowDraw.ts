import type { MascotState, Surface } from './snowEngine';

export const COL = 4; // larghezza di una colonna di neve, in px

export interface Palette {
    top: string;
    bottom: string;
    shade: string;
    edge: string; // filo superiore: sul tema chiaro stacca la neve dal bianco
    cast: string;
    flake: string;
    powder: string;
}

export const PALETTES: { light: Palette; dark: Palette } = {
    light: {
        top: '#F7FBFF',
        bottom: '#C6DAEC',
        shade: 'rgba(120,160,200,0.20)',
        edge: 'rgba(96,138,180,0.65)',
        cast: 'rgba(0,30,70,0.14)',
        flake: '#9DBFDD',
        powder: '#A9C7E1',
    },
    dark: {
        top: '#FFFFFF',
        bottom: '#C9D5E2',
        shade: 'rgba(110,135,165,0.22)',
        edge: 'rgba(255,255,255,0)',
        cast: 'rgba(0,0,0,0.35)',
        flake: '#FFFFFF',
        powder: '#FFFFFF',
    },
};

const INK = '#26313D';
const CARROT = '#F07F2E';
const SCARF = '#D8283B';
const DISC = '#2F6BFF';

/** Grana leggera, per non avere un bianco piatto */
export function makeGrain(ctx: CanvasRenderingContext2D): CanvasPattern | null {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 96;
    const t = tile.getContext('2d');
    if (!t) return null;
    for (let i = 0; i < 420; i++) {
        t.fillStyle = Math.random() < 0.5 ? 'rgba(90,120,155,0.16)' : 'rgba(255,255,255,0.5)';
        t.fillRect(Math.random() * 96, Math.random() * 96, 1, 1);
    }
    return ctx.createPattern(tile, 'repeat');
}

/** Traccia da sinistra a destra (o al contrario) una curva morbida sulle colonne */
function trace(ctx: CanvasRenderingContext2D, n: number, w: number, y: (i: number) => number, reverse: boolean) {
    const px = (i: number) => Math.min(i * COL, w);
    for (let k = 0; k < n - 1; k++) {
        const i = reverse ? n - 1 - k : k;
        const j = reverse ? i - 1 : i + 1;
        ctx.quadraticCurveTo(px(i), y(i), (px(i) + px(j)) / 2, (y(i) + y(j)) / 2);
    }
    const end = reverse ? 0 : n - 1;
    ctx.lineTo(px(end), y(end));
}

export function drawPile(ctx: CanvasRenderingContext2D, s: Surface, pal: Palette, grain: CanvasPattern | null) {
    const n = s.height.length;
    const top = (i: number) => s.base[i] - s.height[i];
    const low = (i: number) => s.base[i] + s.drip[i] * Math.min(1, s.height[i] / 7);

    const body = new Path2D();
    const shape = body as unknown as CanvasRenderingContext2D;
    shape.moveTo(0, top(0));
    trace(shape, n, s.w, top, false);
    shape.lineTo(s.w, low(n - 1));
    trace(shape, n, s.w, low, true);
    shape.closePath();

    const shade = new Path2D();
    const inner = shade as unknown as CanvasRenderingContext2D;
    const mid = (i: number) => s.base[i] - s.height[i] * (0.42 + 0.2 * Math.sin(i / 9));
    inner.moveTo(0, mid(0));
    trace(inner, n, s.w, mid, false);
    inner.lineTo(s.w, low(n - 1));
    trace(inner, n, s.w, low, true);
    inner.closePath();

    const depth = s.el ? 18 : 34;
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.el) {
        ctx.save();
        ctx.translate(0, 2);
        ctx.fillStyle = pal.cast;
        ctx.fill(body);
        ctx.restore();
    }
    const g = ctx.createLinearGradient(0, -depth, 0, s.el ? 8 : 0);
    g.addColorStop(0, pal.top);
    g.addColorStop(1, pal.bottom);
    ctx.fillStyle = g;
    ctx.fill(body);
    ctx.fillStyle = pal.shade;
    ctx.fill(shade);
    if (grain) {
        ctx.fillStyle = grain;
        ctx.fill(body);
    }

    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i < n; i++) {
        if (s.height[i] < 0.6) {
            pen = false;
            continue;
        }
        const x = Math.min(i * COL, s.w);
        if (pen) ctx.lineTo(x, top(i));
        else ctx.moveTo(x, top(i));
        pen = true;
    }
    ctx.stroke();
    ctx.restore();
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, pal: Palette) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x, y, r * 1.05);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.6, pal.top);
    g.addColorStop(1, pal.bottom);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 1;
    ctx.stroke();
}

function eyes(ctx: CanvasRenderingContext2D, x: number, y: number, gap: number, blink: boolean) {
    ctx.fillStyle = INK;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + side * gap, y, 1.6, blink ? 0.4 : 1.8, 0, 0, 6.29);
        ctx.fill();
    }
}

function carrot(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number) {
    ctx.fillStyle = CARROT;
    ctx.beginPath();
    ctx.moveTo(x, y - 1.8);
    ctx.lineTo(x + dir * 9, y + 1.2);
    ctx.lineTo(x, y + 1.8);
    ctx.closePath();
    ctx.fill();
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#1D47B0';
    ctx.beginPath();
    ctx.ellipse(0, 1.4, 12, 3.4, 0, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = DISC;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 3.4, 0, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, -0.2, 7, 1.7, 0, 0, 6.29);
    ctx.stroke();
    ctx.restore();
}

/** Pupazzo con un frisbee per cappello: se lo tocchi salta e lo lancia */
export function drawMascot(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    m: MascotState,
    pal: Palette,
    time: number
) {
    const g = m.grow;
    const sway = Math.sin(time * 1.3) * 0.02;
    const blink = time % 4.2 < 0.13;
    ctx.save();
    ctx.translate(x, y - m.jump);
    ctx.rotate(sway);
    ctx.scale(1, 0.25 + 0.75 * g);
    ctx.globalAlpha = Math.min(1, g * 2);

    ctx.strokeStyle = '#6B4A34';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    const lift = m.jump > 2 ? -9 : 0;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 11, -15);
        ctx.lineTo(side * 20, -20 + lift);
        ctx.lineTo(side * 23, -24 + lift);
        ctx.moveTo(side * 20, -20 + lift);
        ctx.lineTo(side * 24, -19 + lift);
        ctx.stroke();
    }

    ball(ctx, 0, -10, 14, pal);
    const hx = m.look * 1.5;
    ball(ctx, hx, -32, 10.5, pal);

    ctx.fillStyle = SCARF;
    ctx.beginPath();
    ctx.roundRect(-9.5, -25.5, 19, 5, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(3, -23, 5, 12, 2);
    ctx.fill();

    ctx.fillStyle = INK;
    for (const by of [-14, -8]) {
        ctx.beginPath();
        ctx.arc(-1, by, 1.2, 0, 6.29);
        ctx.fill();
    }
    eyes(ctx, hx + m.look * 2.5, -35, 3.6, blink);
    carrot(ctx, hx + m.look * 2.5, -31, m.look < -0.1 ? -1 : 1);

    if (m.disc > 0) {
        // Boomerang: esce verso destra e torna in testa
        const a = m.disc * Math.PI * 2;
        disc(ctx, hx + (1 - Math.cos(a)) * 55, -42 - Math.sin(m.disc * Math.PI) * 26, Math.sin(a) * 0.35);
    } else {
        disc(ctx, hx, -42, -0.12);
    }
    ctx.restore();
}

/** Testa che spunta dalla neve in fondo alla schermata */
export function drawPeeker(ctx: CanvasRenderingContext2D, x: number, top: number, peek: number, pal: Palette, time: number) {
    const y = top + 16 - peek * 19 + Math.sin(time * 1.1) * 0.8;
    ball(ctx, x, y, 14, pal);
    const look = Math.sin(time * 0.6) > 0 ? 1 : -1;
    eyes(ctx, x + look * 2.5, y - 4, 4.4, time % 3.7 < 0.13);
    carrot(ctx, x + look * 2.5, y + 1, look);
}
