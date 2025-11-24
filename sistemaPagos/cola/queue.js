import Queue from 'queue';

const date = new Date();
let contadorTarea = 0;

const tarea = new Queue({
    concurrency: 1000,
    autostart: true
});

tarea.addEventListener('start', () => {
    console.log(`${date} Iniciando la tarea.`);
});

tarea.addEventListener('success', () => {
    contadorTarea = contadorTarea - 1;
    console.log(`${date} Tarea completada.`);
    console.log(`${date} Tareas en cola: ${contadorTarea}`);
});

tarea.addEventListener('end', () => {
    console.log(`${date} Todas las tareas han sido procesadas.`);
});

function añadirTarea(nombreTarea, funcionTarea) {
    contadorTarea = contadorTarea + 1;
    tarea.push(funcionTarea);
    console.log(`${date} Tarea ${nombreTarea} añadida a la cola.`);
    console.log(`${date} Tareas en cola: ${contadorTarea}`);
}

export { añadirTarea };