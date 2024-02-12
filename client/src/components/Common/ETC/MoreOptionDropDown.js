import React, { useState } from 'react';
import '../Style/Common.css';
import MoreOption from '../Button/MoreOption';
import OptionDropDown from './OptionDropDown';

const MoreOptionDropDown = props => {
    const { onMoreOptionClick, childNodes, width, margin, disableButtonRipple } = props;
    const [anchorEl, setAnchorEl] = useState(null);
    const [isMoreOptions, setIsMoreOptions] = useState(false);
    let modalWidth = '172px';
    let modalMargin = '0px 0px 0px 4px';

    if (width) modalWidth = width;
    if (margin) modalMargin = margin;

    const handleOptionsClick = e => {
        if(onMoreOptionClick) onMoreOptionClick();
        setIsMoreOptions(!isMoreOptions);
        setAnchorEl(e.currentTarget);
    };

    const handleOptionsClose = () => {
        setIsMoreOptions(false);
        setAnchorEl(null);
    };

    return (
        <div className="MoreOption" onClick={e => e.stopPropagation()}>
            <MoreOption isOpenOptions={isMoreOptions} onClick={e => handleOptionsClick(e)} disableButtonRipple={disableButtonRipple}/>
            <OptionDropDown
                isMoreOptions={isMoreOptions}
                closeMoreOptions={handleOptionsClose}
                childNodes={childNodes}
                anchorEl={anchorEl}
                width={modalWidth}
                margin={modalMargin}
                horizontalBoxPosition="right"
            />
        </div>
    );
};

export default MoreOptionDropDown;
