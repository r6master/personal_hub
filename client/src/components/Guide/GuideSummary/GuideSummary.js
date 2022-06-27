import React from 'react';
// import Summary from './Summary';
import Settings from './Settings';
import Tools from './Tools';
import Warning from './Warning';
import { Grid } from '@mui/material';
import Summary from './Summaryy';

const GuideSummary = () => (
    <Grid container spacing={2}>
        <Grid item sm={12} md={7}>
            <Summary />
        </Grid>

        <Grid item sm={12} md={5}>
            <Tools />
        </Grid>
        <Grid item sm={12} md={7}>
            <Settings />
        </Grid>
        <Grid item sm={12} md={5}>
            <Warning />
        </Grid>
    </Grid>
);

export default GuideSummary;
