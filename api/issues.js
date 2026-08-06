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

issuesRouter.post('/',(req, res, next) => {
    const issue = req.body.issue;
    const name = issue.name;
    const issueNumber = issue.issueNumber;
    const publicationDate = issue.publicationDate;
    const artistId = issue.artistId
    const artistSql = `SELECT * FROM Artist WHERE Artist.id = $artistId`;
    const artistValues = {$artistId: artistId};
    
    db.get(artistSql, artistValues, (err, artist) => {
        if (err) {
            next(err);
        } else  {
            if (!name || !issueNumber || !publicationDate || !artist ) {
                return res.sendStatus(400);
        } 
            const sql = `INSERT INTO Issue (name, issue_number, publication_date, artist_id, series_id) 
            VALUES ($name, $issueNumber, $publicationDate, $artistId, $seriesId)`;
            const values = {
                $name: name,
                $issueNumber: issueNumber,
                $publicationDate: publicationDate,
                $artistId: artistId,
                $seriesId: req.params.seriesId
            };

            db.run(sql, values, function(err) {
                if (err) {
                    next(err);
                } else {
                    db.get(`SELECT * FROM Issue WHERE Issue.id = ${this.lastID}`,
                        (err, issue) => {
                            res.status(201).json({issue: issue});
                        }
                    )
                }
            })
        }
        
    })


   

})

module.exports = issuesRouter;
