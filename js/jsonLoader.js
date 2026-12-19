let jsonData = {
    razas: {}
};

let audios = [];

// Importar JSON existente
document.getElementById('jsonFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    try {
        jsonData = JSON.parse(await file.text());

        if (!jsonData.razas) {
            throw new Error('El JSON no contiene la propiedad razas');
        }

        document.getElementById('jsonStatus').textContent =
            'JSON cargado correctamente.';
    } catch (error) {
        alert('Error al cargar el JSON: ' + error.message);
    }
});


// Detectar archivos de audio
document.getElementById('audioFiles').addEventListener('change', (e) => {
    // Liberar las URLs temporales de la selección anterior
    audios.forEach(audio => URL.revokeObjectURL(audio.url));

    audios = Array.from(e.target.files).map(file => ({
        archivo: file.name,
        texto: '',
        url: URL.createObjectURL(file)
    }));

    renderAudios();
});


// Mostrar archivos, reproductor y campos de texto
function renderAudios() {
    const container = document.getElementById('audioList');

    container.innerHTML = '';

    audios.forEach((audio, index) => {
        const div = document.createElement('div');

        div.innerHTML = `
            <p><strong>${escapeHTML(audio.archivo)}</strong></p>

            <audio controls preload="metadata" src="${audio.url}"></audio>

            <input
                type="text"
                placeholder="Escribí la frase correspondiente"
                value="${escapeHTML(audio.texto)}"
                data-index="${index}"
            >
            <hr>
        `;

        const input = div.querySelector('input');

        input.addEventListener('input', (e) => {
            audios[index].texto = e.target.value;
        });

        container.appendChild(div);
    });

    // Al reproducir un audio, pausar los demás
    container.querySelectorAll('audio').forEach(player => {
        player.addEventListener('play', () => {
            container.querySelectorAll('audio').forEach(other => {
                if (other !== player) other.pause();
            });
        });
    });
}


// Evitar insertar texto de archivos como HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[char]);
}


// Generar y exportar JSON
document.getElementById('exportButton').addEventListener('click', () => {

    const razaId = document.getElementById('razaId').value.trim();
    const razaNombre = document.getElementById('razaNombre').value.trim();

    const unidadId = document.getElementById('unidadId').value.trim();
    const unidadNombre = document.getElementById('unidadNombre').value.trim();

    const unidadIcono = document.getElementById('unidadIcono').value.trim();
    const audioPath = document.getElementById('audioPath').value.trim();

    if (!razaId || !razaNombre || !unidadId || !unidadNombre || !unidadIcono) {
        alert('Completá todos los datos de la unidad.');
        return;
    }

    if (audios.length === 0) {
        alert('Seleccioná al menos un archivo de audio.');
        return;
    }

    if (audios.some(audio => !audio.texto.trim())) {
        alert('Hay audios sin una frase asignada.');
        return;
    }

    // Crear la raza si todavía no existe
    if (!jsonData.razas[razaId]) {
        jsonData.razas[razaId] = {
            nombre: razaNombre,
            unidades: {}
        };
    }

    // Crear o actualizar la unidad
    jsonData.razas[razaId].unidades[unidadId] = {
        nombre: unidadNombre,
        icono: unidadIcono,
        frases: audios.map(audio => ({
            texto: audio.texto.trim(),
            audio: `${audioPath.replace(/\/?$/, '/')}${audio.archivo}`
        }))
    };

    // Descargar JSON
    const contenido = JSON.stringify(jsonData, null, 4);

    const blob = new Blob([contenido], {
        type: 'application/json'
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'races.json';

    link.click();

    URL.revokeObjectURL(url);
});
