const socket = io.connect();

const roomSelect = document.getElementById('roomSelect');
const delButton = document.getElementById('delBtn');
const msgInput = document.getElementById('msgInput');
const addRoomDiv = document.getElementById('addRoom');
const roomAddBtn = document.getElementById('roomAddBtn');
const hideChatBtn = document.getElementById('hideChatBtn');
const chatDiv = document.getElementById('chatDiv');
const userlistDiv = document.getElementById('userlistDiv');
const adduserbtn = document.getElementById('adduserbtn');
const adduserlist = document.getElementById('adduserlist');
const chatBox = document.getElementById('chatBox');


window.addEventListener("message", (e) => {
    console.log(e.origin)
    if (event.origin !== "http://example.org:8080") return;
    console.log("window.addEventListener('message', (e)", ei, e.origin, e.data);
});

roomSelect.addEventListener('change', (e) => {
    e.preventDefault();
    if (roomSelect.value != 0) {
        addRoomDiv.hidden = true;
        socket.emit('change room', roomSelect.value);
        userlistDiv.innerHTML = roomSelect.options[roomSelect.selectedIndex].text;
    }
    else {
        addRoomDiv.hidden = false;
    }
});

roomAddBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const newRoomName = document.getElementById('nameRoomInput');
    const newRoomUsersList = document.getElementById('trollsListInput');
    socket.emit('add room', { roomName: newRoomName.value, usersList: trollsListInput.value });
    addRoomDiv.hidden = true;
    newRoomName.value = "";
    newRoomUsersList.value = "";
});

adduserbtn.addEventListener('click', (e) => {
    e.preventDefault();
    const roomId = roomSelect.value;
    const addUsersList = adduserlist.value;
    socket.emit('add room user', roomId, addUsersList );
    adduserlist.value = "";
});

delButton.addEventListener('click', (e) => {
    const roomId = roomSelect.value;
    e.preventDefault();
    socket.emit('leave room', { roomId: roomId });
});

msgInput.addEventListener('keypress', (e) => {
    if (e.code == "Enter") {
        if (e.ctrlKey) {
            msgInput.value = msgInput.value + "\n";
            return true;
        }
        if (e.shiftKey) {
            msgInput.value = msgInput.value;
            return true;
        }
        const roomId = roomSelect.value;
        socket.emit('chat message', { roomId: roomId, message: msgInput.value });
        msgInput.value = '';
    }
});

socket.on('refresh room', function (msgList, currentUser, roomList, newRoom) {
    //refresh du select
    roomSelect.options.length = 0;
    roomList.push({ id: 0, name: '&lt;Ajouter&gt;', userlist: '' });
    roomList.forEach((room) => {
        const roomOption = document.createElement('option');
        roomOption.value = room.id;
        roomOption.innerHTML = room.name + (room.id != 0 ? ' ( ' + room.userlist.split(',').length + ' utilisateurs )' : '');
        roomSelect.appendChild(roomOption);
    });

    // refresh des  messages
    roomSelect.value = currentUser.currentroomid;
    const roomId = roomSelect.value;
    let compteur = 0;
    let suffixe = '_pair'
    if (currentUser.currentroomid == roomId) {
        userlistDiv.innerHTML = "Salle actuelle : " + currentUser.roomInfos.name + '<br> Utilisateurs autorisés  : ' + currentUser.roomInfos.userlist;
        chatBox.innerHTML = '';
        messageTable = document.createElement("table");
        messageTable.className = "messageTable";

        msgList.forEach((message) => {
            suffixe = compteur++ % 2 == 0 ? '_pair' : '_impair';
            const messageTr = document.createElement('tr');
            messageTr.className = "messageTr" + suffixe;

            const timeStampTd = document.createElement('td');
            timeStampTd.className = "timeStampTd" + suffixe;
            const timeStampText = document.createTextNode(message.time_msg);
            timeStampTd.appendChild(timeStampText);
            messageTr.appendChild(timeStampTd);

            const userTd = document.createElement('td');
            userTd.className = "userTd" + suffixe;
            const userText = document.createTextNode(message.nom);
            userTd.appendChild(userText);
            messageTr.appendChild(userTd);

            const texteTd = document.createElement('td');
            texteTd.className = "texteTd" + suffixe;
            const texteArray = message.texte.split('\n');
            texteArray.forEach((texteLine) => {
                const texteText = document.createTextNode(texteLine);
                texteTd.appendChild(texteText);
                const texteBr = document.createElement("br");
                texteTd.appendChild(texteBr);
            });
            messageTr.appendChild(texteTd);
            messageTable.appendChild(messageTr);
        });
        chatBox.appendChild(messageTable);
        if (messageTable.rows.length > 0) { 
            messageTable.rows[messageTable.rows.length - 1].scrollIntoView(false);
        }
        window.scrollTo(0, document.body.scrollHeight);
    }
});
