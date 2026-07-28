const bodyParser = require('body-parser');
const cors = require('cors');
const errorHandler = require('errorhandler');
const express = require('express');
const morgan = require('morgan');

const apiRouter = require('./api/api');

const app = express();

app.use(bodyParser.json());
app.use(cors());

app.use('/api', apiRouter);

app.use(morgan('dev'));
app.use(errorHandler());

module.exports = app; 