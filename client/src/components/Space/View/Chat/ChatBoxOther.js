import * as React from 'react';
import styles from '../../Style/Space.module.css';
import { Avatar, Stack } from '@mui/material';

const ChatBoxOther = props => {
    const { profile_url, profile_color, profile_name, message } = props;

    return (
        <div className={styles.ChatBoxOther}>
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start">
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
                <Stack
                    direction="column"
                    justifyContent="flex-start"
                    alignItems="flex-start"
                    spacing={2}
                >
                    <div className={styles.ChatBoxOtherText}>{message}</div>
                </Stack>
            </Stack>
        </div>
    );
};

export default ChatBoxOther;
