import * as React from 'react';
import styles from '../../Style/Space.module.css';
import { Avatar, Stack } from '@mui/material';

const ChatBoxMy = props => {
    const { message } = props;

    return (
        <div>
            <Stack direction="row" justifyContent="flex-end" alignItems="flex-start">
                <Stack
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    spacing={2}
                >
                    <div className={styles.ChatBoxMyText}>{message}</div>
                </Stack>
            </Stack>
        </div>
    );
};

export default ChatBoxMy;
