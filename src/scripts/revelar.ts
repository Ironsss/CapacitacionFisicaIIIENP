// Revelado paso a paso, compartido por <PasoAPaso> y <Conversor>.
// Estructura: [data-revelar] > [data-paso]*  +  botones [data-acc="sig|todo|reset"]
function iniciar(raiz: HTMLElement) {
  if (raiz.dataset.listo) return;
  raiz.dataset.listo = '1';
  const pasos = Array.from(raiz.querySelectorAll<HTMLElement>('[data-paso]'));
  const sig = raiz.querySelector<HTMLButtonElement>('[data-acc="sig"]');
  const todo = raiz.querySelector<HTMLButtonElement>('[data-acc="todo"]');
  const reset = raiz.querySelector<HTMLButtonElement>('[data-acc="reset"]');
  const contador = raiz.querySelector<HTMLElement>('[data-contador]');
  let visibles = 1;

  const pintar = (enfocar = false) => {
    pasos.forEach((p, i) => {
      p.hidden = i >= visibles;
      p.classList.toggle('es-actual', i === visibles - 1);
    });
    const fin = visibles >= pasos.length;
    if (sig) sig.disabled = fin;
    if (todo) todo.disabled = fin;
    if (reset) reset.disabled = visibles <= 1;
    if (contador) contador.textContent = `Paso ${visibles} de ${pasos.length}`;
    if (enfocar) pasos[visibles - 1]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  sig?.addEventListener('click', () => { visibles = Math.min(pasos.length, visibles + 1); pintar(true); });
  todo?.addEventListener('click', () => { visibles = pasos.length; pintar(); });
  reset?.addEventListener('click', () => { visibles = 1; pintar(); });
  pintar();
}

document.querySelectorAll<HTMLElement>('[data-revelar]').forEach(iniciar);
