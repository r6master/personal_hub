import { Modal } from '@mui/material';
import React from 'react';
import styles from '../Style/Common.module.css'
import Cross from '../Button/Cross';
// Latest Base modal frame (23/12/05)
// version after BaseFrameV2

function BaseModalFrame({
    title,
    icon,
    contents,
    isOpen,
    onClose,
    width,
    height,
    action,
}) {
    return (
        <Modal open={isOpen} >
            <div
                style={{ width: width, height: height ? height : 'auto' }}
                className={styles.BaseModalFrame}
            >
                {(
                    <div className={styles.BaseModalHeader}>
                       
                        <div >
                            {icon}
                            <label className="Label_L1">{title}</label>
                        </div>
                        {<div className={styles.BaseModalClose}>
                                    <Cross onClick={onClose} size="24" />
                                </div>}
                    </div>
                )}
                <div className={styles.BaseModalContent}>{contents}</div>
                {action && <div className={styles.BaseModalAction}>{action}</div>}
            </div>
        </Modal>
    );
}

export default BaseModalFrame;