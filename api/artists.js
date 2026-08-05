const express = require('express');
const artistRouter = express.Router();

const sqlite3 = require('sqlite3');
const db = new sqlite3.Database(process.env.TEST_DATABASE || '../database.sqlite');

artistRouter.get('/', (req, res, next) => {
    db.all(`SELECT * FROM Artist WHERE Artist.is_currently_employed = 1`, 
        (err, artists) => {
            if (err) {
                next(err);
            } else {
                res.status(200).json({artists: artists});
            }
})
});

artistRouter.param('artistId', (req, res, next, artistId) => {
    const sql = `SELECT * FROM Artist WHERE Artist.id = $artistId`;
    const values = {$artistId: artistId};
    db.get(sql, values, (err, artist) => {
        if(err) {
            next(err);
        } else if (artist) {
            req.artist = artist;
            next();
        } else {
            res.sendStatus(404);
        }
    })
});

artistRouter.get('/:artistId', (req, res, next) => {
    res.status(200).json({artist: req.artist});
})

artistRouter.post('/', (req, res, next) => {
    const artist = req.body.artist;
    const name = artist.name;
    const dateOfBirth = artist.dateOfBirth;
    const biography = artist.biography;
    const isCurrentlyEmployed = artist.isCurrentlyEmployed === 0 ? 0 : 1;
    if (!name || !dateOfBirth || !biography) {
        return res.sendStatus(400);
    } 

    const sql = `INSERT INTO Artist (name, date_of_birth, biography, is_currently_employed) 
    VALUES ($name, $dateOfBirth, $biography, $isCurrentlyEmployed)`;
    const values = {
        $name: name,
        $dateOfBirth: dateOfBirth,
        $biography: biography,
        $isCurrentlyEmployed: isCurrentlyEmployed
    };

    db.run(sql, values, function(err) {
        if (err) {
            next(err);
        } else {
            db.get(`SELECT * FROM Artist WHERE Artist.id = ${this.lastID}`,
                (err, artist) => {
                    res.status(201).json({artist: artist})
                }
            );
        }
    })
});

artistRouter.put('/:artistId', (req, res, next) => {
    const updatedArtist = req.body.artist;
    const updatedName = updatedArtist.name;
    const updatedDateOfBirth = updatedArtist.dateOfBirth;
    const updatedBiography = updatedArtist.biography;
    const updatedIsCurrentlyEmployed = updatedArtist.isCurrentlyEmployed === 0 ? 0 : 1;
    if (!updatedName || !updatedDateOfBirth || !updatedBiography) {
        return res.sendStatus(400);
    } 
    
    const sql = `UPDATE Artist SET name = $name,
    date_of_birth = $dateOfBirth, 
    biography = $biography, 
    is_currently_employed = $isCurrentlyEmployed 
    WHERE Artist.id = $artistId`;

    const values = {
        $name: updatedName,
        $dateOfBirth: updatedDateOfBirth,
        $biography: updatedBiography,
        $isCurrentlyEmployed: updatedIsCurrentlyEmployed,
        $artistId: req.params.artistId
    }

    db.run(sql, values, function(err) {
        if (err) {
            next(err)
        } else {
            db.get(`SELECT * FROM Artist WHERE Artist.id = ${req.params.artistId}`, 
                (err, artist) => {
                    res.status(200).json({artist: artist});
            })
        }
    })
});

artistRouter.delete('/:artistId', (req, res, next) => {
    const sql = `UPDATE Artist SET is_currently_employed = 0 WHERE Artist.id = $artistId`;
    const values = {
        $artistId: req.params.artistId
    }

    db.run(sql, values, function(err) {
        if (err) {
            next(err)
        } else {
            db.get(`SELECT * FROM Artist WHERE Artist.id = ${req.params.artistId}`, 
                (err, artist) => {
                    res.status(200).json({artist: artist})
                }
             )
        }
    })
})



module.exports = artistRouter;
 