import * as React from 'react';
import styles from '../../Style/Space.module.css';
import { Stack } from '@mui/material';

const ChatBoxOther = props => {
    const { user_name, message } = props;

    return (
        <div>
            <div className={styles.ChatBoxOtherLabel}>{user_name}</div>
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start">
                <Stack
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    spacing={2}
                >
                    <div className={styles.ChatBoxOtherText}>{message}</div>
                </Stack>
            </Stack>
        </div>
    );
};

export default ChatBoxOther;
