import { io } from 'socket.io-client';
let socket;
export const initSocket = (userId)=>{
    socket = io('http://localhost:5000');
    socket.emit('join', {userId});
    return socket;
};
export const getSocket = ()=> socket;
