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
    const handleClose = () => {};
    let [isModalHeader, setIsModalHeader] = React.useState(true);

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
    };

    React.useEffect(() => {
        if (isHeader !== undefined) {
            setIsModalHeader(isHeader);
        }

        return () => {
            setIsModalHeader(true);
        };
    }, [isHeader]);

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div
                style={{ width: width, height: height ? height : 'auto', borderRadius : '21px' }}
                className="SpacesModalFrame"
            >
                {isModalHeader && (
                    <div className="SpacesModalHeader">
                        {isClose && (
                            <div className="SpacesModalClose">
                                <CrossButton onClick={onClick} size="12" color="#596777" />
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
        </Modal>
    );
};

export default BaseFrame;
