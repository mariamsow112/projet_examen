const express = require('express');
const app = express();
const path = require('path');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'pages'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const tacheRoutes = require('./route/tache_route');
app.use('/', tacheRoutes);

// Page 404
app.use((req, res) => res.status(404).render('404'));

app.listen(3000, () => console.log("Lien local : http://localhost:3000"));