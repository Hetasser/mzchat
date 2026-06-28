var express = require('express');
var router = express.Router();
const user = require('../lib/user');

/* GET home page. */
router.get('/', async function (req, res, next) {
    const currentUser = req.session.passport.user;

    const roomList = await user.getRooms(currentUser);

    roomList.push({
        id: '0', name: '<Ajouter>', userlist: ''
    });
    const hideCreateDiv = roomList.length > 0;
    res.render('index', { title: 'MZ Chat', userId: currentUser.id, rooms: roomList, hideCreate: hideCreateDiv });
});

module.exports = router;
