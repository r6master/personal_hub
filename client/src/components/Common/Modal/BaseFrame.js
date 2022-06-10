import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import styles from '../Style/Common.module.css';

const BaseFrame = props => {
    const { title, icon, contents, isOpen, onClick, width, height, isHeader, minHeight } = props;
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
            {/* <Modal open={isOpen ? isOpen : false} onClose={handleClose}> */}
            <div style={{ width: width, height: height, minHeight }} className={styles.modalFrame}>
                {isModalHeader && (
                    <div className={styles.modalHeader}>
                        <div className={styles.modalClose}>
                            <CrossButton onClick={onClick} />
                        </div>
                        <div className={styles.modalTitle}>
                            {icon}
                            <label className="H4">{title}</label>
                        </div>
                    </div>
                )}
                <div className={styles.modalContent}>{contents}</div>
            </div>
        </Modal>
    );
};

export default BaseFrame;
