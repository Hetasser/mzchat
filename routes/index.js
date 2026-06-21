var express = require('express');
var router = express.Router();
var db = require('../lib/database');
const url = require('url');

/* GET home page. */
router.get('/', function (req, res, next) {


    var parsedURL = url.parse(req.url, true);
    console.log("parsedURL", parsedURL);
    let userItem = {};

    const userIdMH = req.session.passport.user.id_mh;
    db.getUsersRooms(userIdMH).then((value) => {
        const selectRooms = value.rows;
        selectRooms.push({
            id: '0', name: '<Ajouter>'
        });
        const hideCreateDiv = selectRooms.length > 0;
        console.log("selectRooms",selectRooms);
        res.render('index', { title: 'MZ Chat', userId: userIdMH, rooms: selectRooms, hideCreate: hideCreateDiv });
    });
    
});

module.exports = router;
