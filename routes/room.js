var express = require('express');
var router = express.Router();
const db = require('../lib/database');

/* GET users listing. */
router.get('/create/:roomName',
    async function (req, res, next) {
        const roomName = req.params.roomName;
        console.log(roomName);
        const test2 = await (db.createRoom(roomName));    
        const roomId = test2.rows[0].id;
        const listUsers = req.query.u;
        console.log(listUsers, roomId)
        await listUsers.forEach((user_id) => { db.addUsersToRoom(roomId, user_id) });
        res.send('room created with id ' + roomId);
    }
);

router.get('/listRooms/:userId',
    async function (req, res, next) {
        const userid = req.params.userId;
        const roomList = await (db.getRoomsIds(userid));
        let roomIdList = [];
        roomList.rows.forEach((room) => { roomIdList.push(room.room_id); });
        res.send('list of rooms for user ' + userid + ' : ' + roomIdList);
    }
);

router.get('/listMessage/:id',
    async function (req, res, next) {
        const userid = req.params.id;
        const test = await (db.getUser(userid));
        const test2 = await (db.createRoom("toto"));
        console.log(test2.rows);
        const listUsers = req.query.u;
        console.log("listUsers", listUsers);
        await listUsers.forEach((user_id) => { db.addUsersToRoom(test2.rows[0].id, user_id) });
        res.send('respond with another resource : ' + test.rows[0].id_mh + ' / ' + test.rows[0].nom_mh);
    }
);

router.get('/addMessage/:roomId',
    async function (req, res, next) {
        const userid = req.params.userId;
        const roomList = await (db.getRoomsIds(userid));
        let roomIdList = [];
        roomList.rows.forEach((room) => { roomIdList.push(room.room_id); });
        res.send('list of rooms for user ' + userid + ' : ' + roomIdList);
    }
);

module.exports = router;