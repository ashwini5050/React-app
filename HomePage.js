// src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { getUsers } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const [users,setUsers] = useState([]);
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();

  useEffect(()=>{
    getUsers(token).then(res=>{
      // Exclude current user from list
      setUsers(res.data.filter(u=>u._id !== userId));
    }).catch(err=>console.log(err));
  },[]);

  return (
    <div>
      <h2>Users</h2>
      <ul>
        {users.map(u=>(
          <li key={u._id} style={{cursor:'pointer'}} onClick={()=>navigate('/chatPage',{state:{toId:u._id}})}>
            {u.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
