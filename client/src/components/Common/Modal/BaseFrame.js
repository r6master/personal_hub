import * as React from 'react';
import { Modal } from '@mui/material';
import CrossButton from '../Button/Cross';
import styles from '../Style/Common.module.css';

const BaseFrame = props => {
    const { title, icon, contents, isOpen, onClick, width, height } = props;
    const handleClose = () => {};

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div style={{ width: width, height: height }} className={styles.modalFrame}>
                <div className={styles.modalHeader}>
                    <div className={styles.modalClose}>
                        <CrossButton onClick={onClick} />
                    </div>
                    <div className={styles.modalTitle}>
                        {icon}
                        <label>{title}</label>
                    </div>
                </div>
                <div className={styles.modalContent}>{contents}</div>
            </div>
        </Modal>
    );
};

export default BaseFrame;
