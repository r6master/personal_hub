import { Modal } from '@mui/material';
import React from 'react';
import '../Style/Common.css';

function MessageBox(props) {
    const { title, description, onCancel, onClick, onClick1, onClick2, isOpen, width, buttonCount, buttonText1, buttonText2 } = props;

    const ref = React.useRef(null);
    const handleClickOutside = (event) => {
        if (ref.current && !ref.current.contains(event.target) && onCancel) {
            onCancel();
        }
    };

    React.useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);

    return (
        <Modal open={isOpen} BackdropProps={{ style: { backgroundColor: 'rgba(0, 0, 0, 0.2)' } }} onClose={onCancel} >
            <div className="MessageBox" style={{ width: width ? width : '270px' }} ref={ref}>
                <div className="MessageBoxContent">
                    <div className="Title ButtonText1">{title}</div>
                    <div className="Description Body2">{description}</div>
                </div>
                {buttonCount && buttonCount > 1 ? (
                    buttonCount === 2 ? (
                        <div className="MessageBoxHorizonButtons">
                            <div className="CancelButton ButtonText2" onClick={onCancel}>
                                Cancel
                            </div>
                            <div className="ConfirmButton ButtonText1" onClick={onClick}>
                                {buttonText1}
                            </div>
                        </div>
                    ) : (
                        <div className="MessageBoxVerticalButtons">
                            <div className="Button1 ButtonText1" onClick={onClick1}>
                                {buttonText1}
                            </div>
                            <div className="Button2 ButtonText2" onClick={onClick2}>
                                {buttonText2}
                            </div>
                            <div className="CancelButton ButtonText2" onClick={onCancel}>
                                Cancel
                            </div>
                        </div>
                    )
                ) : (
                    <div className="MessageBoxHorizonButtons">
                        <div className="OKButton" onClick={onClick}>
                            OK
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
}

export default MessageBox;
