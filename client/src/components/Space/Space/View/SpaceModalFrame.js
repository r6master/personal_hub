import * as React from 'react';
import { Button, Modal } from '@mui/material';
import CrossButton from '../../../Common/Button/Cross';
import ArrowLeftButton from '../../../Common/Button/ArrowLeft';
import '../../Style/Space.css';

const BaseFrame = props => {
    const {
        title,
        icon,
        isBack,
        contents,
        isOpen,
        isLeftClose,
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
    const handleClose = () => {};
    let [isModalHeader, setIsModalHeader] = React.useState(true);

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
                className="SpaceModalFrame"
            >
                {isModalHeader && (
                    <div className="SpaceModalHeader">
                        {isLeftClose ? (
                            isBack ? (
                                <div className="SpaceModalClose">
                                    <ArrowLeftButton onClick={onClick} size="24" />
                                </div>
                            ) : (
                                <div className="SpaceModalClose">
                                    <CrossButton onClick={onClick} size="12" />
                                </div>
                            )
                        ) : (
                            <div className="SpaceModalConfirmButton"></div>
                        )}
                        <div className="SpaceModalTitle">
                            {icon}
                            <label className="Headline">{title}</label>
                        </div>
                        {isRightClose ? (
                            isBack ? (
                                <div className="SpaceModalClose">
                                    <ArrowLeftButton onClick={onClick} size="24" />
                                </div>
                            ) : (
                                <div className="SpaceModalClose">
                                    <CrossButton onClick={onClick} size="12" />
                                </div>
                            )
                        ) : (
                            <div className="SpaceModalConfirmButton"></div>
                        )}
                    </div>
                )}
                <div className="SpaceModalContent">{contents}</div>
                {action && <div className="SpaceModalAction">{action}</div>}
            </div>
        </Modal>
    );
};

export default BaseFrame;
