import * as React from 'react';
import styles from '../../Style/Space.module.css';
import { Avatar, Stack } from '@mui/material';

const ChatBoxMy = props => {
    const { profile_url, profile_color, profile_name, message } = props;

    return (
        <div className={styles.ChatBoxMy}>
            <Stack direction="row" justifyContent="flex-end" alignItems="flex-start">
                <Stack
                    direction="column"
                    justifyContent="flex-end"
                    alignItems="flex-start"
                    spacing={2}
                >
                    <div className={styles.ChatBoxMyText}>{message}</div>
                </Stack>
                {profile_url === null ? (
                    <Avatar
                        alt={profile_name}
                        sx={{ bgcolor: profile_color, width: 42, height: 42, margin: '16px' }}
                    >
                        {profile_name}
                    </Avatar>
                ) : (
                    <Avatar
                        sx={{ width: 42, height: 42, margin: '16px' }}
                        alt={profile_name}
                        src={profile_url}
                    />
                )}
            </Stack>
        </div>
    );
};

export default ChatBoxMy;
