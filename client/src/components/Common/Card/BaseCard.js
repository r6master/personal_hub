import { CardMedia } from '@mui/material';
import { CardActions } from '@mui/material';
import { CardContent } from '@mui/material';
import { Card } from '@mui/material';
import React from 'react';
import '../Style/Common.css';

function BaseCard(props) {
    const { data, actions, onClick } = props;

    return (
        <Card hover data-card_id={data.id} sx={{ maxWidth: 300 }} onClick={onClick}>
            <CardMedia
                component="img"
                height="230"
                image={data.thumbnail_url ? `/${data.thumbnail_url}` : '/icon/model.png'}
                alt={data.title}
            />
            <CardContent>
                <span className="H8">{data.title}</span>
                <p className="Body14 Ellipsis">{data.description}</p>
            </CardContent>
            <CardActions sx={{ justifyContent: 'space-around' }}>
                {actions && actions(data)}
            </CardActions>
        </Card>
    );
}

export default BaseCard;
