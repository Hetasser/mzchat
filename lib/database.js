const { Pool } = require('pg');
const pool = new Pool({
    user: 'mzchat',
    host: 'localhost',
    database: 'mzchat',
    password: 'mzchat',
    port: 5432
});

module.exports = {
    getUser: (userkey) => {
        const query = 'select * from users where key = $1';
        const queryReturn = pool.query(query, [userkey]);
        return queryReturn; 
    },

    addMessage: (userId, message, roomid) => {
        const query = 'insert into messages (user_id, texte, room_id) Values ($1,$2,$3) ';
        pool.query(query, [userId, message, roomid]);
    },

    getLastMessages: (nbMessages, room_id) => {
        const query = 'select ts,user_id,texte from messages where room_id = $1 order bu ts desc limit $2';
        const queryReturn = pool.query(query, [nbMessages, room_id]);
        return queryReturn; 
    },

    getRoomsIds: (user_id) => {
        const query = 'select room_id from room_user where user_id = $1';
        const queryReturn = pool.query(query, [user_id]);
        return queryReturn; 
    },

    createRoom: (room_name) => {
        const query = 'insert into rooms (name) values ($1) returning id';
        console.log(query, [room_name]);
        const queryReturn = pool.query(query, [room_name]);
        return queryReturn;
    },

    addUsersToRoom: (room_id, user_id) => {
        const query = 'insert into room_user (room_id, user_id) values ($1,$2)';
        const queryReturn = pool.query(query, [room_id, user_id]);
        return queryReturn;
    }
};