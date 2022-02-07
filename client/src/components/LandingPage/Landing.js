import { Stack } from '@mui/material';
import React from 'react';

function Landing(props) {
    const { landingImg } = props;
    return (
        <div>
            <div className="Img"></div>
            <Stack>
                <div>
                    <span>Are you new to zinnoVERSE?</span>
                </div>
            </Stack>
        </div>
    );
}

export default Landing;
