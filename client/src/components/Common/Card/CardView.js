import { Grid } from '@mui/material';
import React from 'react';
import BaseCard from './BaseCard';

const CardView = props => {
    const { cardData, actions, onClick } = props;

    return (
        <Grid container spacing={1}>
            {cardData.data.map(data => (
                <Grid item xs={6} sm={4} md={4} lg={3} key={data.id}>
                    <BaseCard data={data} actions={actions} onClick={onClick} />
                </Grid>
            ))}
        </Grid>
    );
};

export default CardView;
