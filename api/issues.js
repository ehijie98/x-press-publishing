const express = require('express');
const issuesRouter = express.Router({mergeParams: true});

const db = require('./db');

issuesRouter.get('/', (req, res, next) => {
    const sql = `SELECT * FROM Issue WHERE Issue.series_id = $seriesId`;
    const values = {$seriesId: req.params.seriesId};

    db.all(sql, values, (err, issues) => {
        if (err) {
            next(err);
        } else {
            res.status(200).json({issues: issues});
        }
    });
});

module.exports = issuesRouter;
