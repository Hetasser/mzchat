var express = require('express');
var router = express.Router();
const db = require('../lib/database');

/* GET home page. */
router.get('/add', 
    async function (req, res, next) {
        const test = await (db.getUser(12345));
        console.log(test.rows[0]);
        res.send('respond with another resource : ' + test.rows[0].id_mh + ' / ' + test.rows[0].nom_mh);
    }
);
router.get('/list', 
    async function (req, res, next) {
        const test = await (db.getUser(12345));
        console.log(test.rows[0]);
        res.send('respond with another resource : ' + test.rows[0].id_mh + ' / ' + test.rows[0].nom_mh);
    }
);
 
module.exports = router;
