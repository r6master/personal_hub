import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../../Common/Button/Cross';
import ArrowLeftButton from '../../Common/Button/ArrowLeft';
import '../Style/Space.css';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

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
        width,
        height,
        isHeader,
        action,
    } = props;
    const handleClose = () => {};
    const {display} = useDisplay()
    let [isModalHeader, setIsModalHeader] = React.useState(true);

    const [modalWidth, setModalWidth] =React.useState()
    const [modalHeight, setModalHeight] =React.useState()
   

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



    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div
                style={{ width: modalWidth, height: modalHeight }}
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
                                    <CrossButton onClick={onClick} size="24" />
                                </div>
                            )
                        ) : (
                            <div className="SpaceModalConfirmButton"></div>
                        )}
                        <div className="SpaceModalTitle">
                            {icon}
                            <label className="Label_L1">{title}</label>
                        </div>
                        {isRightClose ? (
                            isBack ? (
                                <div className="SpaceModalClose">
                                    <ArrowLeftButton onClick={onClick} size="24" />
                                </div>
                            ) : (
                                <div className="SpaceModalClose">
                                    <CrossButton onClick={onClick} size="24" />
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
