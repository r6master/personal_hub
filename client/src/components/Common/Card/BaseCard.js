import { CardMedia } from '@mui/material';
import { CardActions } from '@mui/material';
import { CardContent } from '@mui/material';
import { Card } from '@mui/material';
import React from 'react';
import { BaseCardStyle } from '../Style/CommonComponentStyle';

function BaseCard(props) {
    const { data, actions, onClick, onDoubleClick, selectedCard } = props;
    const isActive = selectedCard === data.id;
    return (
        <Card
            data-card_id={data.id}
            sx={BaseCardStyle(isActive)}
            onClick={e => onClick(e, data)}
            onDoubleClick={e => (onDoubleClick !== undefined ? onDoubleClick(e, data.id) : null)}
        >
            <CardMedia
                sx={{ objectFit: 'scale-down' }}
                component="img"
                height="200"
                image={data.thumbnail_url ? `/${data.thumbnail_url}` : '/icon/model.png'}
                alt={data.title}
            />
            <CardContent sx={{ padding: '8px' }}>
                <span
                    className="SmallTitle Ellipsis"
                    style={{ display: 'inline-block', width: '20rem' }}
                >
                    {data.title}
                </span>
                <p className="DropdownButtonText Ellipsis" style={{ width: '18rem' }}>
                    {data.description || 'N/A'}
                </p>
            </CardContent>
            <CardActions sx={{ justifyContent: 'space-around' }}>
                {actions && actions(data)}
            </CardActions>
        </Card>
    );
}

export default BaseCard;
