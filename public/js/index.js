var socket = io.connect();

const roomList = document.getElementById('roomSelect');
const delButton = document.getElementById('delBtn');
const msgInput = document.getElementById('msgInput');
const addRoomDiv = document.getElementById('addRoom');
const roomAddBtn = document.getElementById('roomAddBtn');
const hideChatBtn = document.getElementById('hideChatBtn');
const chatDiv = document.getElementById('chatDiv'); 

roomList.addEventListener('change', function (e) {
    e.preventDefault();
    if (roomList.value != 0) {
        addRoomDiv.hidden = true;
        socket.emit('change room', roomList.value);
    }
    else {
        addRoomDiv.hidden = false;
    }
});

roomAddBtn.addEventListener('click', function (e) {
    e.preventDefault();
    const newRoomName = document.getElementById('nameRoomInput');
    const newRoomUsersList = document.getElementById('trollsListInput');
    console.log('newRoomName.value,trollsListInput.value', newRoomName.value, trollsListInput.value);
    socket.emit('add room', { roomName: newRoomName.value, usersList: trollsListInput.value });
});

delButton.addEventListener('click', function (e) {
    var roomId = roomList.value;
    e.preventDefault();
    socket.emit('delete room', { roomId: roomId });
});

msgInput.onkeydown = function (e) {
    if (e.keyCode == 13) {
        var roomId = roomList.value;
        socket.emit('chat message', { roomId: roomId, message: msgInput.value });
        msgInput.value = '';
    }
};

socket.on('refresh room', function (msgList, msgRoomId) {
    var roomId = roomList.value;
    if (msgRoomId == roomId) {
        var msgDisplay = document.getElementById('chatBox');
        msgDisplay.innerHTML = '';
        msgList.forEach((message) => {
            var item = document.createElement('tr');
            var timeStamp = document.createElement('td');
            timeStamp.innerHTML = message.time_msg;
            item.appendChild(timeStamp);
            var user = document.createElement('td');
            user.innerHTML = message.nom_mh;
            item.appendChild(user);
            var texte = document.createElement('td');
            texte.innerHTML = message.texte;
            item.appendChild(texte);
            msgDisplay.appendChild(item);

        });
        window.scrollTo(0, document.body.scrollHeight);
    }
});

hideChatBtn.addEventListener('click', function (e) {
    e.preventDefault();
    chatDiv.toggleAttribute("hidden");
    console.log("chatDiv.getAttribute('hidden')", chatDiv.getAttribute('hidden'),chatDiv.getAttribute('hidden') !== null);
    hideChatBtn.value = (chatDiv.getAttribute('hidden') !== null ? 'Montrer le Chat' : 'Cacher le chat');
});


socket.on('refresh rooomList', function (newRoomList) {
    console.log('newRoomList', newRoomList);
    roomList.options.length = 0;
    newRoomList.push({ id: 0, name: '&lt;ajouter&gt;' });
    newRoomList.forEach((room) => {
        const roomSelect = document.createElement('option');
        console.log('room.id,room.name', room.id, room.name);
        roomSelect.value = room.id;
        roomSelect.innerHTML = room.name;
        roomList.appendChild(roomSelect);
    });


});