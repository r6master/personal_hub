import * as React from 'react';
import { Badge } from '@mui/material';
import { styled } from '@mui/material/styles';

const EffectBadge = props => {
    const { color, positionVertical, positionHorizontal, component, variant } = props;

    const StyledBadge = styled(Badge)(({ theme }) => ({
        '& .MuiBadge-badge': {
            backgroundColor: color,
            color: color,
            boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
            '&::after': {
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                animation: 'ripple 1.2s infinite ease-in-out',
                border: '1px solid currentColor',
                content: '""',
            },
        },
        '@keyframes ripple': {
            '0%': {
                transform: 'scale(.8)',
                opacity: 1,
            },
            '100%': {
                transform: 'scale(2.4)',
                opacity: 0,
            },
        },
    }));

    return (
        <StyledBadge
            overlap="circular"
            anchorOrigin={{ vertical: positionVertical, horizontal: positionHorizontal }}
            variant={variant}
        >
            {component}
        </StyledBadge>
    );
};

export default EffectBadge;
