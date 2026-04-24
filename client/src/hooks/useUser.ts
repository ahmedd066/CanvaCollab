import { useState, useEffect } from 'react';

export const useUser = () => {
    const [username, setUsername] = useState<string>('');

    useEffect(() => {
        let storedUser = localStorage.getItem('canva_clone_user');
        if (!storedUser) {
            storedUser = `User_${Math.floor(Math.random() * 10000)}`;
            localStorage.setItem('canva_clone_user', storedUser);
        }
        setUsername(storedUser);
    }, []);

    return { username };
};
