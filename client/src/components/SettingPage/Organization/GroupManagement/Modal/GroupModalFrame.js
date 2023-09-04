
import { Modal } from '@mui/material';
import React from 'react';
import Cross from '../../../../Common/Button/Cross';
import styles from '../../../Style/GroupManagement.module.css'

function GroupModalFrame(props) {
    const {
        title,
        icon,
        isBack,
        contents,
        isOpen,
        isRightClose,
        onClose,
        width,
        height,
        action,
    } = props;

    const handleClose = () => {};

    return (
        <Modal open={isOpen} onClose={handleClose}>
            <div
                style={{ width: width, height: height ? height : 'auto' }}
                className={styles.GroupModalFrame}
            >
                {(
                    <div className={styles.GroupModalHeader}>
                       
                        <div className={styles.GroupModalTitle}>
                            {icon}
                            <label className="Label_L1">{title}</label>
                        </div>
                        {<div className={styles.GroupModalClose}>
                                    <Cross onClick={onClose} size="24" />
                                </div>}
                    </div>
                )}
                <div className={styles.GroupModalContent}>{contents}</div>
                {action && <div className={styles.GroupModalAction}>{action}</div>}
            </div>
        </Modal>
    );
}

export default GroupModalFrame;
