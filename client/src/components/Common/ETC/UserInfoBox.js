import React from 'react';
import UserAvatar from './UserAvatar';
import styles from '../Style/Common.module.css';

function UserInfoBox({user, size = 32}) {
    const {first_name, last_name, profile_url, email} = user
    return (
        <div className={styles.UserInfoBox}>
        <UserAvatar size={size} user={{
                            first_name: first_name,
                            last_name: last_name,
                            profile_url: profile_url,
                        }} />
        <div className={styles.UserInfo}>
            <label className="Body_16pt">
                {first_name + ' ' + last_name}
            </label>
            <label className="Stylized_Caption1">{email}</label>
        </div>
    </div>
    );
}

export default UserInfoBox;