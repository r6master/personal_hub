import * as React from 'react';
import '../Style/Common.css';

const ConfirmMessage = props => {
    const {
        title,
        message,
        isOpen,
        onClose,
        onConfirm,
        onCancel,
        confirmButtonText,
        isBackDrop
    } = props;
    const ref = React.useRef(null);

    const handleClickOutside = (event) => {
        if (ref.current && !ref.current.contains(event.target)) {
            onClose();
        }
    };

    React.useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);

    let backdrop = false;
    if (isBackDrop) backdrop = isBackDrop;

    return (
        <div className={isOpen ? "ConfirmMessageBack" : ''} style={{ backgroundColor: backdrop === true ? 'rgba(0, 0, 0, 0.2)' : '' }}>
            <div className={'ConfirmMessage ' + (isOpen ? 'openModal' : '')} ref={ref}>
                {isOpen ? (
                    <>
                        <div className='MessageContent'>
                            <div className="Title ButtonText1">
                                {title}
                            </div>
                            <div className="Description Body2">
                                {message}
                            </div>
                        </div>
                        <div className="MessageButton">
                            <div className='ButtonText2 CancelBtn'
                                onClick={onCancel}>
                                Cancel
                            </div>
                            <div className='ButtonText1 ConfirmBtn'
                                onClick={onConfirm}>
                                {confirmButtonText}
                            </div>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
};

export default ConfirmMessage;
