//User profil megjelenítése
import axiosInstance from '../api/axiosInstance';
import {useState, useEffect} from 'react';

export default function UserProfile() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await axiosInstance.get('/users/profile');
            setUser(response.data);
        } catch (error) {
            console.error('Error fetching user profile:', error);
        }
    };

    if (!user) {
        return <p>Adatbetöltése...</p>;
    }

    return (
        <div>
            <h2>User Profile</h2>
            <img src={`http://localhost:3000/images/${user.profileimage}`} alt="Profile" width="150" />
            <p><strong>ID:</strong> {user.id}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role}</p>
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Phone:</strong> {user.phone}</p>
        </div>
    );
}
