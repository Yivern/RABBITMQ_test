// SE DEBEN EJECUTAR LOS 2 ARCHIVOS PARA ESTE PROYECTO

var amqp = require('amqplib/callback_api');
const http = require('http');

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
    };

    if (req.url != '/procesar-pago' || req.method != 'POST') {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain');
        res.end(`Metodo no permitido.`);
        console.log(`HTTP/1.1 ${res.statusCode} Metodo no permitido. ${date} `);
        return;
    };

    let body = '';

    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        const data = JSON.parse(body);
        const queue = data.cola;
        const orden = data.orden;
        const valor = parseFloat(data.valor);
        const tarea = {
            ordenID: orden,
            valor: valor
        }

        amqp.connect('amqp://localhost', function (error0, connection) {
            if (error0) {
                throw error0;
            };
            connection.createChannel(function (error1, channel) {
                if (error1) {
                    throw error1;
                };

                channel.assertQueue(queue, {
                    durable: false
                });
                channel.sendToQueue(queue, Buffer.from(JSON.stringify(tarea)));
                console.log("[x] Sent", queue);
            });
        });

        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain');
        res.end(`Tarea para procesar el pago de la orden ${queue} añadida a la cola.`);
        console.log(`HTTP/1.1 ${res.statusCode} Tarea para procesar el pago de la orden ${queue} añadida a la cola. ${date}`);
    });
});

server.listen(port, () => {
    console.log(`Servidor HTTP escuchando en http://localhost:${port}`);
});