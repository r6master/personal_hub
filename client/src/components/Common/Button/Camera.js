import * as React from 'react';
import { IconButton, Input } from '@mui/material';
import CameraIcon from '../Icon/Camera';

const Camera = props => {
    const { size, color, onChange } = props;

    let iconSize = 24;
    let iconColor = '#3E7BFA';

    if (size) {
        iconSize = size;
    }

    if (color) {
        iconColor = color;
    }

    const handleChange = event => {
        onChange(event);
    };

    return (
        <label htmlFor="icon-button-file">
            <input
                accept="image/*"
                id="icon-button-file"
                type="file"
                style={{ display: 'none' }}
                onChange={handleChange}
            />
            <IconButton component="span">
                <CameraIcon size={iconSize} color={iconColor} />
            </IconButton>
        </label>
    );
};

export default Camera;
