var express = require('express');
var router = express.Router();
const db = require('../lib/database');

/* GET users listing. */
router.get('/:id',
    async function (req, res, next) {
        const userid = req.params.id;
        const test = await (db.getUser(userid));
        const test2 = await (db.createRoom("toto"));
        console.log(test2.rows);
        const listUsers = req.query.u;
        console.log("listUsers", listUsers);
        await listUsers.forEach((user_id) => {  db.addUsersToRoom(test2.rows[0].id,user_id) });
        res.send('respond with another resource : ' + test.rows[0].id_mh + ' / ' + test.rows[0].nom_mh);
    }
);

module.exports = router;