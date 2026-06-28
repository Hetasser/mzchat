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

    /*******************************************************************************
     * Tout ce qui concerne les utilisateurs
     * 
     *******************************************************************************/
    getUserInfos: async (userId) => {
        const query = 'select * from mhusers where id = $1';
        return new Promise((resolve, reject) => {
            pool.query(query, [userId], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    createUser: async (user) => {
        const query = 'insert into mhusers (id, nom, key) Values ($1,$2,$3) returning id, nom, key';
        return new Promise((resolve, reject) => {
            pool.query(query, [user.id, user.nom, user.key], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    getUserRooms: async (user) => {
        const query = "select r.id, r.name, string_agg(u.nom,',') as userlist \
                        from rooms r inner join room_user ru on r.id = ru.room_id inner join mhusers u on ru.user_id = u.id \
                        where r.id in (select r2.id from rooms r2 inner join room_user ru2 on r2.id = ru2.room_id \
                        inner join mhusers u2 on ru2.user_id = u2.id where u2.id = $1 ) group by  r.id, r.name order by r.name";
        return new Promise((resolve, reject) => {
            pool.query(query, [user.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    setUserCurrentRoom: async (user, room) => {
        const query = 'update mhusers set currentroomid = $1 where id = $2 returning id, currentroomid';
        return new Promise((resolve, reject) => {
            pool.query(query, [room.id, user.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    getUserCurrentRoom: async (user) => {
        const query = 'select  r.* from rooms r inner join users u on u.currentroomid = r.id where u.id = $1';
        return new Promise((resolve, reject) => {
            pool.query(query, [user.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    /*******************************************************************************
     * Tout ce qui concerne les salles
     * 
     *******************************************************************************/

    createRoom: async (roomName) => {
        const query = 'insert into rooms (name) values ($1) returning id, name';
        return new Promise((resolve, reject) => {
            pool.query(query, [roomName], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    getRoomInfos: async (roomId) => {
        const query = "select r.id, r.name, string_agg(u.nom,',') as userlist from room_user  ru  \
                        inner join rooms r on ru.room_id = r.id \
                        inner join mhusers u on ru.user_id = u.id\
                        where r.id = $1 \
                        group by r.id,r.name  order by r.id asc";
        return new Promise((resolve, reject) => {
            pool.query(query, [roomId], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    addMessageToRoom: async (user, room, message ) => {
        const query = 'insert into messages (user_id, texte, room_id) Values ($1,$2,$3) returning id';
        return new Promise((resolve, reject) => {
            pool.query(query, [user.id, message, room.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    getLastMessages: async (room, nbMessages) => {
        const query = ' select * from  ( \
                        select m.ts, m.ts::date as date_msg, m.ts::timestamp(0)::time as time_msg, u.nom, m.texte  \
                        from messages m inner join mhusers u on m.user_id = u.id  \
                        where m.room_id = $1 order by m.ts desc limit ' + nbMessages + '  \
                        ) first order by ts asc';
        return new Promise((resolve, reject) => {
            pool.query(query, [room.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    /*******************************************************************************
     * Tout ce qui concerne les liens utilisateurs/salles
     * 
     *******************************************************************************/

    addUserToRoom: async (room, user) => {
        const query = 'insert into room_user (room_id, user_id) values ($1,$2) returning room_id, user_id';
        return new Promise((resolve, reject) => {
            pool.query(query, [room.id, user.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    removeUserFromRoom: async (room, user) => {
        const query = 'delete from room_user where room_id = $1 and user_id = $2';
        return new Promise((resolve, reject) => {
            pool.query(query, [room.id, user.id], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },

    checkAllowedUser: async (room, user) => {
        const query = 'select 1 from room_user where room_id = $1 and user_id = $2';
        return new Promise((resolve, reject) => {
            pool.query(query, [room.id, user.id ], function (err, result) {
                if (err) {
                    reject(err);
                }
                resolve(result);
            });
        });
    },
};