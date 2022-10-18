import * as React from 'react';
import '../../../Style/Spaces.css';
import { Stack } from '@mui/material';

const ChatBoxOther = props => {
    const { user_name, message } = props;

    return (
        <div>
            <div className='ChatBoxOtherLabel'>{user_name}</div>
            <Stack direction="row" justifyContent="flex-start" alignItems="flex-start">
                <Stack
                    direction="column"
                    justifyContent="center"
                    alignItems="center"
                    spacing={2}
                >
                    <div className='ChatBoxOtherText'>{message}</div>
                </Stack>
            </Stack>
        </div>
    );
};

export default ChatBoxOther;
