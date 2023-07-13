import * as React from 'react';
import { Button, Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import '../Style/Common.css';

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
        isRightClose
    } = props;
    const handleClose = () => {};
    let [isModalHeader, setIsModalHeader] = React.useState(true);

    const confirmButtonStyle = {
        textTransform: 'none',
        fontFamily: 'Noto Sans',
        fontSize: '17px',
        fontWeight: '600',
        lineHeight: '23.15px',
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

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div
                style={{ width: width, height: height ? height : 'auto' }}
                className="ModalFrameV2"
            >
                {isModalHeader && (
                    <div className="ModalHeaderV2">
                        {isClose && (
                            <div className="ModalCloseV2">
                                <CrossButton onClick={onClick} size="12" />
                            </div>
                        )}
                        <div className="ModalTitleV2">
                            {icon}
                            <label className="Headline">{title}</label>
                        </div>
                        {isRightClose ? (
                            <div className="SpaceModalClose">
                                <CrossButton onClick={onClick} size="24" />
                            </div>
                        ) : (
                            <div className="ModalConfirmButton">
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
                <div className="ModalContentV2">{contents}</div>
                {action && <div className="ModalActionV2">{action}</div>}
            </div>
        </Modal>
    );
};

export default BaseFrame;
