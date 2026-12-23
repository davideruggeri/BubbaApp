import type { SnowEngine } from './snowEngine';

export interface SnowSceneProps {
    dark: boolean;
    /** false quando la schermata non e' in primo piano: l'animazione si ferma */
    active: boolean;
    /** Usato solo dalla demo per i pulsanti di prova */
    onEngine?: (engine: SnowEngine | null) => void;
}
