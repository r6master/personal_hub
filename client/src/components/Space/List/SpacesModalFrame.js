import * as React from 'react';
import { Button, Modal } from '@mui/material';
import CrossButton from '../../Common/Button/Cross';
import '../Style/Spaces.css';

const BaseFrame = props => {
    const {
        title,
        icon,
        contents,
        isOpen,
        isClose,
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
        textAlign: 'left',
        fontFamily: 'Noto Sans',
        fontStyle: 'normal',
        fontWeight: '600',
        fontSize: '1.063rem',
        lineHeight: '1.447rem',
        letterSpacing: '-0.026rem',
        color: '#3E7BFA',
        "&.Mui-disabled": {
            color: "#B2B2B2"
        }
    };

    const modalBackDropStyle = {
        background: '#000000',
        opacity: '0.1'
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
        <Modal open={isOpen} onClose={handleClose} BackdropProps={{ style: modalBackDropStyle }}>
            <div
                style={{ width: width, height: height ? height : 'auto' }}
                className="SpacesModalFrame"
                ref={ref}
            >
                {isModalHeader && (
                    <div className="SpacesModalHeader">
                        {isClose && (
                            <div className="SpacesModalClose">
                                <CrossButton onClick={onClick} size="12" color="#4C4C4C" />
                            </div>
                        )}
                        <div className="SpacesModalTitle">
                            {icon}
                            <label className="ButtonText1">{title}</label>
                        </div>
                        <div className="SpacesModalConfirmButton">
                            <Button
                                sx={confirmButtonStyle}
                                variant="text"
                                onClick={onConfirm}
                                disabled={isDisabled}
                            >
                                {confirmButtonText}
                            </Button>
                        </div>
                    </div>
                )}
                <div className="SpacesModalContent">{contents}</div>
                {action && <div className="SpacesModalAction">{action}</div>}
            </div>
        </Modal >
    );
};

export default BaseFrame;
