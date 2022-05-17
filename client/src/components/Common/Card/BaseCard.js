import { CardMedia } from '@mui/material';
import { CardActions } from '@mui/material';
import { CardContent } from '@mui/material';
import { Card } from '@mui/material';
import React from 'react';

function BaseCard(props) {
    const { data, actions, onClick } = props;

    return (
        <Card data-card_id={data.id} sx={{ maxWidth: 350 }} onClick={e => onClick(e, data.id)}>
            <CardMedia
                sx={{ objectFit: 'scale-down' }}
                component="img"
                height="200"
                image={data.thumbnail_url ? `/${data.thumbnail_url}` : '/icon/model.png'}
                alt={data.title}
            />
            <CardContent sx={{ padding: '8px' }}>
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
