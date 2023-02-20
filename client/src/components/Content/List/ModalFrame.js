import * as React from 'react';
import { Button, Modal } from '@mui/material';
import CrossButton from '../../Common/Button/Cross';
import '../Style/Contents.css';

const BaseFrame = props => {
    const {
        title,
        icon,
        contents,
        isOpen,
        isClose,
        isRightClose,
        onClick,
        onConfirm,
        width,
        height,
        isHeader,
        isDisabled,
        action,
        confirmButtonText,
    } = props;
    const handleClose = () => { };
    let [isModalHeader, setIsModalHeader] = React.useState(true);
    const ref = React.useRef(null);

    const handleClickOutside = (event) => {
        if (ref.current && !ref.current.contains(event.target)) {
            onClick();
        }
    };

    const confirmButtonStyle = {
        textTransform: 'none',
        fontFamily: 'Noto Sans',
        fontSize: '17px',
        fontWeight: '600',
        lineHeight: '20px',
        letterSpacing: '0em',
        // textAlign: 'left',
        padding: 'unset',
    };

    React.useEffect(() => {
        if (isHeader !== undefined) {
            setIsModalHeader(isHeader);
        }

        return () => {
            setIsModalHeader(true);
        };
    }, [isHeader]);

    React.useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div
                style={{ width: width, height: height ? height : 'auto' }}
                className="ContentsModalFrame"
                ref={ref}
            >
                {isModalHeader && (
                    <div className="ContentsModalHeader">
                        <div className="ContentsModalClose">
                            {isClose && <CrossButton onClick={onClick} size="12" color="#596777" />}
                        </div>
                        <div className="ContentsModalTitle">
                            {icon}
                            <label className="ButtonText1">{title}</label>
                        </div>
                        {isRightClose ? (
                            <div className="ContentsModalClose">
                                <CrossButton onClick={onClick} size="24" color="#596777" />
                            </div>
                        ) : (
                            <div className="ContentsModalConfirmButton">
                                <Button
                                    sx={confirmButtonStyle}
                                    variant="text"
                                    onClick={onConfirm}
                                    disabled={isDisabled}
                                >
                                    {confirmButtonText}
                                </Button>
                            </div>
                        )}
                    </div>
                )}
                <div className="ContentsModalContent">{contents}</div>
                {action && <div className="ContentsModalAction">{action}</div>}
            </div>
        </Modal>
    );
};

export default BaseFrame;
