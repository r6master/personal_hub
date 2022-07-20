import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import '../Style/Common.css';

const BaseFrame = props => {
    const { title, icon, contents, isOpen, isClose, onClick, width, height, isHeader, action } =
        props;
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
            <div style={{ width: width, height: height }} className="ModalFrame">
                {isModalHeader && (
                    <div className="ModalHeader">
                        {isClose && (
                            <div className="ModalClose">
                                <CrossButton onClick={onClick} />
                            </div>
                        )}
                        <div className="ModalTitle">
                            {icon}
                            <label className="Title1">{title}</label>
                        </div>
                    </div>
                )}
                <div className="ModalContent">{contents}</div>
                {action && <div className="ModalAction">{action}</div>}
            </div>
        </Modal>
    );
};

export default BaseFrame;
