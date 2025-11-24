// SOLO EJECUTAR APP.JS

import http from 'http';
import { añadirTarea } from './cola/queue.js';

const date = new Date();
const port = 3000;

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1:5500");

    if (req.method == "OPTIONS") {
        res.statusCode = 204;
        res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
        res.setHeader('Content-Type', 'text/plain');
        res.end();
        console.log(`HTTP/1.1 204 OPTIONS ${date}`);
        return;
    }

    if (req.url != '/procesar-pago' || req.method != 'POST') {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain');
        res.end(`Metodo no permitido.`);
        console.log(`HTTP/1.1 ${res.statusCode} Metodo no permitido. ${date} `);
        return;
    }

    let body = '';

    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        const data = JSON.parse(body);

        const tarea = data.cola;
        const orden = data.orden;
        const valor = parseFloat(data.orden);

        añadirTarea(tarea, procesoPago(orden, valor));

        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain');
        res.end(`Tarea para procesar el pago de la orden ${orden} añadida a la cola.`);
        console.log(`HTTP/1.1 ${res.statusCode} Tarea para procesar el pago de la orden ${orden} añadida a la cola. ${date}`);
    });
});

function procesoPago(orden, valor) {
    return function procesarTarea(cb) {
        console.log(`${date} Procesando pago para el pedido ${orden} por un valor de ${valor}.`);

        setTimeout(() => {

            if (Math.random() >= 0.8) {
                console.log(`${date} Fallo el pago de la orden ${orden}.`);
                console.log(' ');
                cb(null, `Pago fallido.`);
                return;
            }

            console.log(`${date} Pago realizado con éxito de la orden ${orden}.`);
            console.log(' ');
            cb(null, `Pago realizado.`);
        }, 2000);
    };
};

server.listen(port, () => {
    console.log(`Servidor HTTP escuchando en http://localhost:${port}`);
});