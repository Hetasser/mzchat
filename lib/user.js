var db = require('./database');

module.exports = {

    /*
        la fonction vérifie l'existence du user dans la table mhusers
    */

   /**
    * 
    * @param {any} user
    *  {
     *   id: async112873,
     *   nom: async 'And You Will Know My Name Is The Trõll',
     *   key: async '<jeton généré par MH'>,
     * }
    */
    exists: async (user) => {
        const dbReturn = await db.getUserInfos(user.id);
        return (dbReturn.rows.length > 0);
    },
    /**
     * ****************************************************************************
     *   La fonction insère le user dans la base, puis crée une room avec uniquement lui dedans
     * @param {any} user 
     *  {
     *   id: async112873,
     *   nom: async 'And You Will Know My Name Is The Trõll',
     *   key: async '<jeton généré par MH'>,
     *   }
     */
    create: async (user) => {
        const dbReturn = await db.createUser(user);
        return (dbReturn.rows[0]);
    },

    /**
     * La fonction renvoie la liste des rooms visibles par l'utilisateur
     * @param {any} user
     */
    getRooms: async (user) => {
        const dbReturn = await db.getUserRooms(user);
        return dbReturn.rows;
    },

    /**
     * La fonction met à jour la room vue par l'utilisateur
     * @param {any} user
     * @param {any} userInfos // {key: cle, value: valeur}
     */
    setCurrentRoom: async (user, room) => {
        const dbReturn = await db.setUserCurrentRoom(user, room);
        return (dbReturn.rows[0]);
    },

    /**
     * La fonction renvoie la liste des rooms visibles par l'utilisateur
     * @param {any} user
     */
    getCurrentRoom: async (user) => {
        const dbReturn = await db.getUserRooms(user);
        return dbReturn.rows[0];
    },

    /**
     * la fonction renvoie les informations de l'utilisateur {id, nom, key, currentRoom}
     * @param {any} user
     */
    getInfos: async (user) => {
        const dbReturn = await db.getUserInfos(user.id);
        return dbReturn.rows[0];
    },

    /**
     * la fonction renvoie les informations de l'utilisateur {id, nom, key, currentRoom}
     * @param {any} userId
     */
    getInfosFromId: async (userId) => {
        const dbReturn = await db.getUserInfos(userId);
        return dbReturn.rows[0];
    },

}