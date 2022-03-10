import * as React from 'react';
import { Snackbar, Alert } from '@mui/material';
import '../Style/Common.css'

const InfoNotification = props => {
    const ref = React.useRef(null);

    React.useEffect(() => {
        showNotification();
        return () => {
        };
    }, []);

    const showNotification = () => {
        ref.current.classList.add('Show');
        setTimeout(() => {
            ref.current.classList.remove('Show');
            ref.current.classList.add('Hide');
        }, 3000);
    };
    return <div ref={ref} className="InfoNotification">Juhee Hwang의 Cam을 공유했습니다.</div>;
};

export default InfoNotification;
