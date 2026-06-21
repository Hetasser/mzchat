const { Pool } = require('pg');
const config = require('../config.js');

const pool = new Pool({
    user: config.db.login,
    host: config.db.host,
    database: config.db.database,
    password: config.db.password,
    port: config.db.port
});

module.exports = {
    getUser: (userkey) => {
        const query = 'select * from mhusers where id_mh = $1';
        return new Promise((resolve, reject) => {
            pool.query(query, [userkey], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    checkAllowedUser: (userId, roomId) => {
        const query = 'select 1 from room_user where room_id = $1 and user_id = $2';
        return new Promise((resolve, reject) => {
            pool.query(query, [roomId, userId ], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    createUser: (userInfos) => {
        const query = 'insert into mhusers (id_mh, nom_mh, key) Values ($1,$2,$3)';
        return new Promise((resolve, reject) => {
            pool.query(query, [userInfos.sub, userInfos.sub, userInfos.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            }); 
        });
    },


    addMessageToRoom: (userId, message, roomid) => {
        const query = 'insert into messages (user_id, texte, room_id) Values ($1,$2,$3) returning id';
        return new Promise((resolve, reject) => {
            pool.query(query, [userId, message, roomid] , function (err, result) {
                if (err) {
                    reject(err);
                }
            resolve(result);
        });
    });
    },

    getLastMessages: (nbMessages, roomInfos) => { 
        const query = ' select * from  ( \
                        select  m.ts, m.ts::date as date_msg, m.ts::timestamp(0)::time as time_msg, u.nom_mh, m.texte \
                        from messages m inner join mhusers u on m.user_id = u.id_mh \
                        where room_id = $1 order by m.ts desc limit 25 \
                        ) first order by ts asc';
        return new Promise((resolve, reject) => {
            pool.query(query, [roomInfos], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    getUsersRooms: (user_id) => {
        const query = 'select r.id, r.name from room_user  ru inner join rooms r on ru.room_id = r.id where ru.user_id = $1 order by r.id asc';
        return new Promise((resolve, reject) => {
            pool.query(query, [user_id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    removeUserFromRoom: (roomId, userId) => {
        const query = 'delete from room_user where room_id = $1 and user_id = $2';
        return new Promise((resolve, reject) => {
            pool.query(query, [roomId, userId], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    createRoom: (room_name) => {
        const query = 'insert into rooms (name) values ($1) returning id';
        console.log('createRoom query room_name', query, room_name)
        return new Promise((resolve, reject) => {
            pool.query(query, [room_name], function (err, result) {
            if (err) {
                reject(err);
            }
            resolve(result);
        });
    });
    },

    addUsersToRoom: (room_id, user_id) => {
        const query = 'insert into room_user (room_id, user_id) values ($1,$2)';
        return new Promise((resolve, reject) => {
            pool.query(query, [room_id, user_id], function (err, result) {
        if (err) {
            reject(err);
        }
        resolve(result);
    });
});
    }
};