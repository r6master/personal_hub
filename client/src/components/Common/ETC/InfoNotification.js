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

    const [isHide, setIsHide] = React.useState(false);
    const [success, setSuccess] = React.useState(null);
    const [progress, setProgress] = React.useState(null);
    const [isOpenNotification, setIsOpenNotification] = React.useState(false);
    const [time, setTime] = React.useState(1000);

    React.useEffect(() => {
        if (text && text.length > 1 && text.search(/\s/) != -1) {
            setTime(3000);
        }
        if (successText && successText.length > 1 && successText.search(/\s/) != -1) {
            setTime(3000);
        }
        if (failText && failText.length > 1 && failText.search(/\s/) != -1) {
            setTime(3000);
        }
    }, [text, successText, failText])

    const handleClose = () => {
        if (isOpenNotification) {
            setIsHide(true);
        }
        if (progressValue === null || progressValue === undefined) onOpen(false);
        else {
            onOpen({
                open: false,
                success: undefined,
                successText: successText,
                failText: failText,
                text: text,
                progress: 0,
            })
        }
        setIsOpenNotification(false)
    }

    React.useEffect(() => {
        if (isOpen === false && text) {
            setIsHide(true);
        }
    }, []);

    React.useEffect(() => {
        if (isOpenNotification !== isOpen) {
            setIsOpenNotification(isOpen)
        }
    }, [isOpen]);

    React.useEffect(() => {
        if (!isOpenNotification) return;
        setSuccess(null)
        setTime(1000);
        if (isSuccess !== null || isSuccess !== undefined) setSuccess(isSuccess);
        if (progressValue || progressValue === 0) setProgress(progressValue);
        else {
            setProgress(null);
            setTimeout(() => {
                handleClose();
            }, time);
        }
    }, [isOpenNotification]);


    React.useEffect(() => {
        if (isSuccess !== undefined) setSuccess(isSuccess)
    }, [isSuccess]);

    React.useEffect(() => {
        if (isSuccess && success === true) {
            setTimeout(() => {
                handleClose();
            }, time)
        }
    }, [success])


    React.useEffect(() => {
        if (progressValue || progressValue === 0) setProgress(progressValue)
    }, [progressValue])

    React.useEffect(() => {
        if (progress === null) return
    }, [progress]);

    const renderItem = () => {
        if (!isOpenNotification) return;
        let result = [];
        // 성공 여부 존재
        if (success !== null) {
            result.push(
                <div className="InfoNotificationCheck" key='success'>
                    {success === true ? <ConfirmCheck /> : <Fail />}
                </div>,
            );
            if (progress !== null) {
                result.push(
                    <div className="InfoNotificationText Body1" key='successFail'>
                        {success === true ? successText : failText}
                    </div>,
                );
            }
        }

        if (progress !== null && success === null && progress !== undefined) {
            result.push(
                <div key="progress" className="InfoNotificationProgress">
                    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <CircularProgress
                            sx={{
                                color: '#3E7BFA',
                            }}
                            size={24}
                            thickness={4}
                        />
                    </div>
                    <div className="InfoNotificationText Body1">
                        {text} {progress + '%'}
                    </div>
                </div>,
            );
            // if (buttonText) {
            //     result.push(
            //         <div className="InfoNotificationCancelButton ButtonText4" key='button'>
            //             <div
            //                 onClick={onCancel}
            //                 style={{
            //                     textTransform: 'none',
            //                     color: '#FF6565',
            //                     cursor: 'pointer',
            //                 }}
            //             >
            //                 {buttonText}
            //             </div>
            //         </div>,
            //     );
            // }
            // progress 없음 = only text
        } else if (progress === null || progress === undefined) {
            result.push(<div className="InfoNotificationText Body1" key='text'>{text}</div>);
        }
        if (result === []) return
        return result;
    };

    return (
        <div
            // className={'InfoNotification Body1 ' + (isOpenNotification ? 'Show' : (isHide ? 'Hide' : ''))
            className={'InfoNotification Body1 ' + (isOpenNotification ? 'Show' : '')
            }
            style={{
                gap: success ? '8px' : '16px',
            }}
        >
            {renderItem()}
        </div >
    );
};

export default InfoNotification;