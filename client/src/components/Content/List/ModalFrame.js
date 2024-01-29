import * as React from 'react';
import { Button, Modal } from '@mui/material';
import CrossButton from '../../Common/Button/Cross';
import '../Style/Contents.css';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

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
        isBackDrop,
        isHeightLimit
    } = props;
    const handleClose = (event, reason) => {
        if (reason && reason == 'backdropClick') {
            onClick();
        }
    };
    const {display} = useDisplay()

    const [modalWidth, setModalWidth] =React.useState()
    const [modalHeight, setModalHeight] =React.useState()
    let [isModalHeader, setIsModalHeader] = React.useState(true);
    let [isModalBackDrop, setIsModalBackDrop] = React.useState(true);
    let [isLimit, setIsLimit] = React.useState(true);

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

    const modalBackDropStyle = {
        background: '#000000',
        opacity: '0.2'
    };

    const modalBackDropNone = {
        background: '#000000',
        opacity: '0'
    }

    React.useEffect(() => {
        if (display === 'mobile') {
            setModalWidth('100%');
            setModalHeight('100%');
        } else{
            setModalWidth(width);
            setModalHeight(height ? height : 'auto');
        }
    }, [display]);

    React.useEffect(() => {
        if (isHeader !== undefined) {
            setIsModalHeader(isHeader);
        }
        return () => {
            setIsModalHeader(true);
        };
    }, [isHeader]);

    React.useEffect(() => {
        if (isBackDrop !== undefined) {
            setIsModalBackDrop(isBackDrop);
        }
        return () => {
            setIsModalBackDrop(true);
        };
    }, [isBackDrop]);

    React.useEffect(() => {
        if (isHeightLimit !== undefined) {
            setIsLimit(isHeightLimit);
        }
        return () => {
            setIsLimit(true);
        }
    }, [isHeightLimit])

    return (
        <Modal open={isOpen} onClose={handleClose} BackdropProps={{ style: isModalBackDrop ? modalBackDropStyle : modalBackDropNone }}>
            <div
                style={{ width: modalWidth, height: modalHeight }}
                className={"ContentsModalFrame " + (isModalBackDrop === false ? "BackDropNone " : 'BackDrop ') + (isLimit === true ? '' : 'SmallFrame')}
            >
                {isModalHeader && (
                    <div className="ContentsModalHeader">
                        <div className="ContentsModalClose">
                            {isClose && <CrossButton onClick={onClick} size="24" color="#596777" />}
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
