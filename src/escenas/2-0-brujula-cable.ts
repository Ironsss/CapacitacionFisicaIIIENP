import type { FabricaEscena } from '../lib/escena3d';
import { construir } from '../lib/escenas-2-0-brujula';

// Brújula bajo un cable paralelo a la aguja, con la pila desconectada (interruptor abierto).
const escena: FabricaEscena = (c) => construir(c, false, 0);
export default escena;
