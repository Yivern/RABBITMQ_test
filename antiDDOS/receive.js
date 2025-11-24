// SE DEBEN EJECUTAR LOS 2 ARCHIVOS PARA ESTE PROYECTO

var amqp = require('amqplib/callback_api');

const date = new Date();
let contadorTarea = 0;

amqp.connect('amqp://localhost', function (error0, connection) {
    if (error0) {
        throw error0;
    }

    connection.createChannel(function (error1, channel) {
        if (error1) {
            throw error1;
        }

        var queue = 'transaccion';

        channel.assertQueue(queue, {
            durable: false
        });

        console.log(`[*] Waiting for messages in ${queue}. To exit press CTRL+C`);
        channel.consume(queue, function procesarTarea(msg) {
            console.log("[x] Received", msg.content.toString());
            contadorTarea = contadorTarea + 1;
            const data = JSON.parse(msg.content.toString());
            console.log(`${date} Procesando pago para el pedido ${data.ordenID} por un valor de ${data.valor}.`);

            setTimeout(() => {

                if (Math.random() >= 0.8) {
                    contadorTarea = contadorTarea - 1;

                    console.log(`${date} Pago fallido. Revise su cuenta bancaria o póngase en contacto con su banco.`);
                    console.log(`Tareas en cola: ${contadorTarea}.`);
                    console.log(' ');
                    return;
                }

                contadorTarea = contadorTarea - 1;
                console.log(`${date} Pago realizado con éxito de la orden ${data.ordenID}.`);
                console.log(`Tareas en cola: ${contadorTarea}.`);
                console.log(' ');
            }, 2000);
        }, {
            noAck: true
        });
    });
});