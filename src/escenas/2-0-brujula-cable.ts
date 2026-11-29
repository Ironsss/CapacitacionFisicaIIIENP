import type { FabricaEscena } from '../lib/escena3d';
import { construir } from './2-0-brujula-comun';

// Brújula bajo un cable paralelo a la aguja, con la pila desconectada (interruptor abierto).
const escena: FabricaEscena = (c) => construir(c, false, 0);
export default escena;
