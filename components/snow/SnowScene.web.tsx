import React, { useEffect, useRef } from 'react';
import { SnowEngine } from './snowEngine';
import type { SnowSceneProps } from './snowTypes';

export default function SnowScene({ dark, active, onEngine }: SnowSceneProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<SnowEngine | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !canvas.parentElement) return;
        const engine = new SnowEngine(canvas, canvas.parentElement);
        engineRef.current = engine;
        onEngine?.(engine);
        return () => {
            engine.destroy();
            engineRef.current = null;
            onEngine?.(null);
        };
    }, []);

    useEffect(() => {
        engineRef.current?.setDark(dark);
    }, [dark]);

    useEffect(() => {
        const engine = engineRef.current;
        if (!engine || !active) return;
        engine.start();
        return () => engine.stop();
    }, [active]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }}
        />
    );
}
