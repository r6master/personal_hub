import React from 'react';
import styles from '../Profile.module.css'


function ProfileInfoItem({labelText, infoData, onChange}) {
    return (
        <div className={styles.ProfileInfoItem}>
        <label className="ButtonText4">{labelText}</label>
        <div className="InputText">
            <input 
                type="text"
                value={infoData}
                onChange={onChange}

            />
        </div>
    </div>
    );
}

export default (ProfileInfoItem);