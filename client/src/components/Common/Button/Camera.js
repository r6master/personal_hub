import * as React from 'react';
import {
    InputDisplayNone
} from '../Style/CommonComponentStyle';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import IconButton from '@mui/material/Button';

const Camera = props => {
    const handleChange = (event) => {
        props.onChange(event);
    };

    return (
        <label htmlFor="icon-button-file">
            <input
                accept="image/*"
                id="icon-button-file"
                type="file"
                onChange={handleChange}
                style={InputDisplayNone}
            />
            <IconButton color="primary" aria-label="upload picture" component="span">
                <PhotoCameraIcon />
            </IconButton>
        </label>
    );
};

export default Camera;
