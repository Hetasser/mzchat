var db = require('./database');

module.exports = {
    /**
     * crée une nouvelle salle et renvoie son id
     * @param String roomName
     * return {id, name}
     */
    create: async (roomName) => {
        const dbReturn = await db.createRoom(roomName);
        return dbReturn.rows[0];
    },

    removeUser: async (room, user) => {
        const dbReturn = await db.removeUserFromRoom(room, user);
        return dbReturn.rows;
    },

    addUser: async (room, user) => {
        const dbReturn = await db.addUserToRoom(room, user);
        return dbReturn.rows[0];
    },

    addMessage: async (user, room, message) => {
        const dbReturn = await db.addMessageToRoom(user, room, message);
        return dbReturn.rows[0].id;
    },

    getInfos: async (roomId) => {
        const dbReturn = await db.getRoomInfos(roomId);
        return dbReturn.rows[0];
    },

    isUserAllowed: async (room, user) => {
        const dbReturn = await db.checkAllowedUser(room, user);
        return (dbReturn.rows.length > 0);

    },

    getLastMessages: async (room, nbMessages) => {
        const dbReturn = await db.getLastMessages(room, nbMessages);
        return dbReturn.rows;

    }
}