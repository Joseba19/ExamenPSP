const express = require('express');
const pc = require('picocolors');
const fs = require('fs');

const juegos = require('./BBDD/juegos.json');
const compras = require('./BBDD/compras.json');

const port = 4567;
const app = express();

app.use(express.json());

app.use((req, res, next) => {
    res.on('finish', () => {
        let status
        if (res.statusCode < 400) {
            status = pc.green(res.statusCode)
        } else {
            status = pc.red(res.statusCode)
        };
        console.log(`[${pc.bold(pc.cyan(req.method))}] ${req.url} -> ${status}`)
    })
    next();
});

app.get('/api/juegos', (req, res) => {
    res.json(juegos);
});

app.get('/api/juegos/:id', (req, res) => {
    const id = Number(req.params.id);
    const juego = juegos.find(j => j.id === id);

    if (!juego) {
       return res.status(404).json({error: 'El juego no existe'});
    };

    res.json(juego);
});

app.post('/api/juegos', (req, res) => {
    const nJuego = {
        id: juegos.length + 1,
        titulo: req.body.titulo,
        desarrollador: req.body.desarrollador,
        anio: req.body.anio,
        genero: req.body.genero,
        precio: req.body.precio,
        retirado: req.body.retirado,
        copiasVendidas: req.body.copiasVendidas
    };

    juegos.push(nJuego);
    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));
    res.status(201).json(nJuego);
});

app.put('/api/juegos/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = juegos.findIndex(j => j.id === id);

    if (index === -1) {
       return res.status(404).json({error: 'El juego no existe'});
    };

    juegos[index] = {
        id: juegos[index].id,
        titulo: req.body.titulo || juegos[index].titulo,
        desarrollador: req.body.desarrollador || juegos[index].desarrollador,
        anio: req.body.anio || juegos[index].anio,
        genero: req.body.genero  || juegos[index].genero,
        precio: req.body.precio  || juegos[index].precio,
        retirado: juegos[index].retirado,
        copiasVendidas: juegos[index].copiasVendidas
    };

    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));
    res.json(juegos[index]);
});

app.delete('/api/juegos/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = juegos.findIndex(j => j.id === id);

    if (index === -1) {
       return res.status(404).json({error: 'El juego no existe'});
    } else if (juegos[index].copiasVendidas > 0) {
        return res.status(409).json({error: 'Este juego tiene una copia vendida'})
    };

    juegos.splice(index, 1);
    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));
    res.status(200).send('El juego se ha eliminado correctamente')
});

app.delete('/api/juegos/titulo/:titulo', (req, res) => {
    const titulo = String(req.params.titulo);
    console.log(titulo)
    const index = juegos.findIndex(j => j.titulo === titulo);

    if (index === -1) {
       return res.status(404).json({error: 'El juego no existe'});
    } else if (juegos[index].copiasVendidas > 0) {
        return res.status(409).json({error: 'Este juego tiene una copia vendida'})
    };

    juegos.splice(index, 1);
    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));
    res.status(200).send('El juego se ha eliminado correctamente')
});

app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});