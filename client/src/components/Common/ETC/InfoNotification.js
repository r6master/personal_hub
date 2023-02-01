import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import '../Style/Common.css';
import ConfirmCheck from '../Icon/ConfirmCheck';
import Fail from '../Icon/Fail';

const InfoNotification = props => {
    const { text,
        isOpen, handleOpen, 
        isProgress, progressValue, 
        isButton, buttonText, onCancel,
        isSuccess, successText, failText } = props;

    const [completed, setCompleted] = React.useState(false);

    React.useEffect(()=> {
        if (progressValue >= 100) {
            setCompleted(true);
            setTimeout(() => {
                handleOpen(false);
            }, 500);
        }
    },[progressValue])


    return (
        <div
            className={
                isOpen
                    ? 'InfoNotification Body1 Show'
                    : (text ? 'InfoNotification Body1 Hide' : 'InfoNotification Body1')
            }
            style={{
                gap: completed ? '8px' : '16px'
            }}
        > 
        {completed ? 
            (
                <>
                    <div className="InfoNotificationCheck">
                        {isSuccess ? <ConfirmCheck /> : <Fail />}
                    </div>
                    <div className="InfoNotificationText Body1">
                        {isSuccess ? successText : failText}
                    </div>
                </>
            ) : (
                <>
                    <div className="InfoNotificationProgress"
                        style={{display: `${isProgress === true ? 'block' : 'none'}`}}
                    >
                        <CircularProgress 
                            variant="determinate" 
                            value={progressValue}
                            sx={{color: '#3E7BFA', }} 
                            size={24}
                            thickness={4}
                            />
                    </div>
                    <div className="InfoNotificationText Body1">
                        {text} {progressValue}%
                    </div>
                    <div className="InfoNotificationCancelButton ButtonText4"
                        style={{display: `${isButton === true ? 'block' : 'none'}`}}
                    >
                        <div onClick={onCancel} 
                            style={{
                            textTransform: 'none', 
                            color: '#FF6565', 
                            cursor:'pointer',
                            }}
                        >
                            {buttonText}
                        </div>
                    </div>
                </>
            )
        }
        </div>
    );
};

export default InfoNotification;
