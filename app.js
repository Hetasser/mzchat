var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const http = require('http');
const { Server } = require("socket.io");
var config = require('./config.js');
var db = require('./lib/database');
var passport = require('passport');
const OAuth2Strategy = require('passport-oauth2');
var session = require('express-session');
const url = require('url');
//const axios = require('axios');


var indexRouter = require('./routes/index');
const { on } = require('cluster');

var app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(session({
    secret: config.web.sessionSecret,
    resave: true,
    saveUninitialized: true }));


// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

passport.use(new OAuth2Strategy({
    authorizationURL: config.oauth2.authendpoint, 
    tokenURL: config.oauth2.tokenurl,
    clientID: config.oauth2.clientid,
    clientSecret: config.oauth2.clientsecret,
    callbackURL: config.oauth2.callback,
    scope: 'profile',
    state: true

},
    async function (accessToken, refreshToken, profile, cb) {
        const accessSplit = accessToken.split('.');
        const accessObject = JSON.parse(Buffer.from(accessSplit[1], 'base64').toString('utf-8'));
        res = await db.getUser(accessObject.sub).then(async (value) => {
            if (value.rows.length === 0) {
                res = await db.createUser(accessObject).then((value) => {
                    userItem = value.rows[0];
                });
                res = await db.createRoom(accessObject.sub).then((value) => {
                    roomId = value.rows[0].id;
                });
                res = await db.addUsersToRoom(roomId, accessObject.sub).then((value) => {
                });
            }
            userItem = value.rows[0];
            return cb(null, userItem);
        });    
        /*    
        const response = await axios({
            method: 'get',
            url: 'https://games.mountyhall.com/mountyhall/libs/oauth2/userinfo.php?accessToken=' + accessToken,
            responseType: 'stream',
        });
        console.log('response',response);
        */
    }
));

passport.serializeUser(function (user, done) {
    done(null, user);
});

passport.deserializeUser(function (user, done) {
    done(null, user);
});
 
app.use('/', indexRouter);

app.get('/auth/mh',
    passport.authenticate('oauth2'),);

app.get('/auth/mh/callback',
    passport.authenticate('oauth2', { failureRedirect: '/error' }), 
    function (req, res) { 
        // Successful authentication, redirect home.
        res.redirect('/');
    });

let roomList;


io.on('connection', async (socket) => {

    const roomListPromise = await db.getUsersRooms(userItem.id_mh).then(value => {
        roomList = value.rows; 

    });

    roomId = roomList.length > 0 ? roomList[0].id : 0

    const msgList = await db.getLastMessages(25, roomId).then(value => {
        socket.emit('refresh room', value.rows, roomId); 
    }); 
    
    socket.on('chat message', async (msg) => {
        await db.checkAllowedUser(userItem.id_mh, msg.roomId).then(async (value) => {
            if (value.rows.length > 0) {
                console.log("into addMessageToRoom ");
                await db.addMessageToRoom(userItem.id_mh, msg.message, msg.roomId).then(value => {
                    const msgList = db.getLastMessages(25, msg.roomId).then(value => {
                        io.emit('refresh room', value.rows, msg.roomId);
                    });
                });
            }
        });
    });

    socket.on('change room', async (roomId) => {
        await db.checkAllowedUser(userItem.id_mh, roomId).then(async (value) => {
            if (value.rows.length > 0) {
                const msgList = await db.getLastMessages(25, roomId).then(value => {
                    io.emit('refresh room', value.rows, roomId);
                });
            }
        });
    });

    socket.on('add room', async (infoMessage) => {
        const createRoom = await db.createRoom(infoMessage.roomName).then(async (value) => {
            console.log('room created', value.rows);
            if (value.rows.length > 0) {
                roomId = value.rows[0].id;
                var usersListArray = infoMessage.usersList.split(',');
                if (usersListArray.indexOf(userItem.id_mh) < 0) { usersListArray.push(userItem.id_mh); }
                usersListArray.forEach(async (userId) => {
                    await db.addUsersToRoom(roomId, userId).then(async (value) => {
                        await db.getUsersRooms(userItem.id_mh).then((value) => {
                            roomList = value.rows;
                            io.emit('refresh rooomList', roomList);
                        });
                    });
                });
            }
        });                
    });

    socket.on('delete room', async (room) => {
        await db.checkAllowedUser(userItem.id_mh, room.roomId).then(async (value) => {
            if (value.rows.length > 0) {
                await db.removeUserFromRoom(room.roomId, userItem.id_mh);
                roomListDeletePromise = await db.getUsersRooms(userItem.id_mh).then(async (value) => {
                    roomList = value.rows;
                    io.emit('refresh rooomList', roomList);
                    const msgList = await db.getLastMessages(25, roomId[0]).then(value => {
                        io.emit('refresh room', value.rows, roomId[0]);
                    });
                });
            }
        });
    }); 


    socket.on('disconnect', () => {
        console.log('user disconnected'); 
    });
});
 
server.listen(config.web.port, () => {
    console.log('server running at ' + config.web.host + ':' + config.web.port);
});
 
// catch 404 and forward to error handler 
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
