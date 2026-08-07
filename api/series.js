const express = require('express');
const seriesRouter = express.Router();
const issuesRouter =  require('./issues');

const db = require('./db');

seriesRouter.get('/', (req, res, next) => {
    db.all(`SELECT * FROM Series`, (err, series) => {
        if (err) {
            next(err);
        } else {
            res.status(200).json({series: series});
        }
        
    })
});

seriesRouter.param('seriesId', (req, res, next, seriesId) => {
    const sql = `SELECT * FROM Series WHERE Series.id = $seriesId`;
    const values = {$seriesId: seriesId};

    db.get(sql, values, (err, series) => {
        if (err) {
            next(err);
        } else if (series) {
            req.series = series;
            next();
        } else {
            res.sendStatus(404);
        }
    })
});

seriesRouter.use('/:seriesId/issues', issuesRouter);

seriesRouter.get('/:seriesId', (req, res, next) => {
    res.status(200).json({series: req.series});
});

seriesRouter.post('/', (req, res, next) => {
    const series = req.body.series;
    const name = series.name;
    const description = series.description;

    if (!name || !description) {
       return res.sendStatus(400)
    } 

    const sql = `INSERT INTO Series (name, description) VALUES ($name, $description)`
    const values = {
        $name: name,
        $description: description
    }

    db.run(sql, values, function(err) {
        if (err) {
            next(err);
        } else {
            db.get(`SELECT * FROM Series WHERE Series.id = ${this.lastID}`, 
                (err, series) =>{
                    res.status(201).json({series: series});
                }
            )
        }
    })
});

seriesRouter.put('/:seriesId', (req, res, next) => {
    const updatedSeries = req.body.series;
    const updatedName = updatedSeries.name;
    const updatedDescription = updatedSeries.description;

    if (!updatedName || !updatedDescription) {
        return res.sendStatus(400);
    }

    const sql = `UPDATE Series SET name = $name, description = $description
    WHERE Series.id = $seriesId`;
    const values = {
        $name: updatedName,
        $description: updatedDescription,
        $seriesId: req.params.seriesId
    };

    db.run(sql, values, (err, series) => {
        if (err) {
            next(err);
        } else {
            db.get(`SELECT * FROM Series WHERE Series.id = ${req.params.seriesId}`,
                (err, series) => {
                    res.status(200).json({series: series});
                }
            )
        }
    });
});

seriesRouter.delete('/:seriesId', (req, res, next) => {
    const issueSql = `SELECT * FROM Issue WHERE Issue.series_id = $seriesId`;
    const issueValues = {$seriesId: req.params.seriesId};

    db.get(issueSql, issueValues, (err, issue) => {
        if (err) {
            next(err);
        } else if (issue) {
            return res.sendStatus(400);
        } else {
            const sql = `DELETE FROM Series WHERE Series.id = $seriesId`;
            const values = {$seriesId: req.params.seriesId};

            db.run(sql, values, function(err) {
                if (err) {
                    next(err);
                } else {
                    res.status(204).send("Series deleted");
                }
            })
        }
    });

    


})

module.exports = seriesRouter;