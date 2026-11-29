import type { FabricaEscena } from '../lib/escena3d';
import { construir } from './2-0-brujula-comun';

// Misma brújula con la pila normal conectada: la aguja está desviada hacia el este (≈22°).
const escena: FabricaEscena = (c) => construir(c, true, 22);
export default escena;
