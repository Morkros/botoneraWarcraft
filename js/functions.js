// Cambiar de vista normalmente
function cambiarVista(newView, playableSound) {
    if (!newView) return;

    const sonido = new Audio(playableSound);
    sonido.play();

    const finalView = newView.includes('.html')
        ? newView
        : `${newView}.html`;

    setTimeout(() => {
        window.location.href = finalView;
    }, 120);
}

// Volver a la vista anterior
function volver(sonido, fallback = 'categories.html') {
  if (sonido) new Audio(sonido).play();

  setTimeout(() => {
    if (window.history.length > 1) {
      history.back();
    } else {
      window.location.replace(fallback);
    }
  }, 120);
}

// Reproducción de sonido
let audioActual = null;

function reproducirSonido(ruta) {
    if (audioActual) {
        audioActual.pause();
        audioActual.currentTime = 0;
    }

    audioActual = new Audio(ruta);
    audioActual.play();
}

// Descarga de audio
function descargarSonido(ruta) {
    const link = document.createElement('a');

    link.href = ruta;
    link.download = '';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}