import React from 'react';
import styles from '../Profile.module.css'
function ProfileInfoItem({labelText, infoData}) {
    return (
        <div className={styles.ProfileInfoItem}>
        <label className="ButtonText4">{labelText}</label>
        <div className="InputText">{infoData}</div>
    </div>
    );
}

export default ProfileInfoItem;