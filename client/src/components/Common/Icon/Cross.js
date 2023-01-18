import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Cross(props) {
    const { color, size } = props;

    //default data
    let iconColor = ColorTypes.GRAY;
    let iconSize = 24;
    // let iconFill = 'none';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <img src="/icon/cross_icon.svg" width={iconSize} height={iconSize} color={iconColor}/>
    );
}

export default Cross;
