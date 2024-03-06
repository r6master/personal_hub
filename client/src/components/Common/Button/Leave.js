import * as React from 'react';
import LeaveIcon from '../Icon/LeaveIcon';
import { IconButton } from '@mui/material';

const Leave = props => {
    const { BGColor, iconColor, hoverIconColor, hoverBGColor, onClick } = props;
    const [isHover, setIsHover] = React.useState(false);

    const handleClick = event => {
        setIsHover(false);
        onClick();
    };

    return (
        <>
            <IconButton
                style={{
                    background: isHover === true ? hoverBGColor : BGColor,
                    borderRadius: '20px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '8px 12px',
                    height: '48px',
                }}
                onMouseEnter={() => setIsHover(true)}
                onMouseLeave={() => setIsHover(false)}
                onClick={handleClick}
                component="span"
                disableRipple
                disableTouchRipple
            >
                <span style={{ display: 'flex', alignItems: 'center', padding: '10px 12px' }}>
                    <LeaveIcon color={isHover === true ? hoverIconColor : iconColor} size={32} />
                </span>
            </IconButton>
        </>
    );
};

export default Leave;
