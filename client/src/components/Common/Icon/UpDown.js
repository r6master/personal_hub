import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function UpDown(props) {
    const { color, size, fill } = props;

     //default data
     let iconColor = ColorTypes.BLACK;
     let iconSize = 24;
     let iconFill = 'none';
 
     if (color) {
         iconColor = color;
     }
 
     if (size) {
         iconSize = size;
     }
 
     if (fill) {
         iconFill = fill;
     }
     
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill={iconFill}
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                d="M12.254 9.921a.917.917 0 00.27-.657.917.917 0 00-.27-.657L8.917 5.27a.946.946 0 00-1.315 0L4.265 8.623a.946.946 0 000 1.315.946.946 0 001.315 0l1.77-1.77v10.635c0 .505.42.927.927.927a.935.935 0 00.927-.927V8.168l1.769 1.77c.337.354.927.354 1.28-.017zM19.737 14.808a.947.947 0 00-1.315 0l-1.753 1.753V5.927A.935.935 0 0015.742 5a.935.935 0 00-.927.927V16.56l-1.77-1.752a.946.946 0 00-1.314 0 .918.918 0 00-.27.657c0 .236.085.472.27.657l3.337 3.337a.946.946 0 001.315 0l3.337-3.337a.93.93 0 00.017-1.314z"
            />
        </svg>
    );
}

export default UpDown;
