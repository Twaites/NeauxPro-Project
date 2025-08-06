import React, { useState, useEffect } from 'react';
import AuthedApiHandler from '../../Api/AuthedApiHandler';

const Outro = () => {
    // Authentication
    const [isAuthed, setAuth] = useState(false);


    useEffect(() => {
        const Api = new AuthedApiHandler('stream');
        Api.Authorize(status => {
            setAuth(status);
        });

        Api.Listener(data => {
            console.log(data);
        });
    }, []);

    if (isAuthed !== true) {
        return (
            <div><p>Outro - No Auth</p></div>);
    } else {
        return (
            <div><p>Outro - Authed</p></div>
        );
    }
};

export default Outro;