import React from 'react';
import styles from '../../Style/GroupManagement.module.css'

function GroupManagementButton(props) {
    const {text} = props;
    return (
        <div className={styles.GroupManagementButton}>
            <span>{text}</span>
        </div>
    );
}

export default GroupManagementButton;