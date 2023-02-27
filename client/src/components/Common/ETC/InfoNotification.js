import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import '../Style/Common.css';
import ConfirmCheck from '../Icon/ConfirmCheck';
import Fail from '../Icon/Fail';

const InfoNotification = props => {
    const {
        text,
        isOpen,
        onOpen,
        progressValue,
        buttonText,
        onCancel,
        isSuccess,
        successText,
        failText,
    } = props;

    const [isCompleted, setIsCompleted] = React.useState(true);

    React.useEffect(() => {
        if (!progressValue) {
            setTimeout(() => {
                onOpen(false);
            }, 500);
        }
    }, [isOpen]);

    React.useEffect(() => {
        if (progressValue >= 100) {
            setIsCompleted(true);
            setTimeout(() => {
                onOpen(false);
            }, 500);
        } else {
            setIsCompleted(false);
        }
    }, [progressValue]);

    const renderItem = () => {
        let result = [];

        if (isSuccess !== undefined) {
            result.push(
                <div className="InfoNotificationCheck" key='success'>
                    {isSuccess ? <ConfirmCheck /> : <Fail />}
                </div>,
            );
        }

        if (progressValue && isCompleted) {
            result.push(
                <div className="InfoNotificationText Body1" key='successFail'>
                    {isSuccess ? successText : failText}
                </div>,
            );
        } else if (progressValue && !isCompleted) {
            result.push(
                <>
                    <div
                        className="InfoNotificationProgress"
                        style={{ display: `${progressValue ? 'block' : 'none'}` }}
                        key='progress'
                    >
                        <CircularProgress
                            variant="determinate"
                            value={progressValue}
                            sx={{ color: '#3E7BFA' }}
                            size={24}
                            thickness={4}
                        />
                    </div>
                    <div className="InfoNotificationText Body1">
                        {text} {progressValue && progressValue + '%'}
                    </div>
                </>,
            );
        } else {
            result.push(<div className="InfoNotificationText Body1" key='text'>{text}</div>);
        }

        if (buttonText) {
            result.push(
                <div className="InfoNotificationCancelButton ButtonText4" key='button'>
                    <div
                        onClick={onCancel}
                        style={{
                            textTransform: 'none',
                            color: '#FF6565',
                            cursor: 'pointer',
                        }}
                    >
                        {buttonText}
                    </div>
                </div>,
            );
        }

        return result;
    };

    return (
        <div
            className={
                isOpen
                    ? 'InfoNotification Body1 Show'
                    : text
                        ? 'InfoNotification Body1 Hide'
                        : 'InfoNotification Body1'
            }
            style={{
                gap: isCompleted ? '8px' : '16px',
            }}
        >
            {renderItem()}
        </div>
    );
};

export default InfoNotification;
