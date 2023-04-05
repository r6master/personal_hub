import React, { useState } from 'react';
import '../Style/Common.css';
import MoreOption from '../Button/MoreOption';
import OptionDropDown from './OptionDropDown';

const MoreOptionDropDown = props => {
    const { onMoreOptionClick, childNodes, width } = props;
    const [anchorEl, setAnchorEl] = useState(null);
    const [isMoreOptions, setIsMoreOptions] = useState(false);
    let modalWidth = '172px';

    if (width) modalWidth = width;

    const handleOptionsClick = e => {
        onMoreOptionClick();
        setIsMoreOptions(!isMoreOptions);
        setAnchorEl(e.currentTarget);
    };

    const handleOptionsClose = () => {
        setIsMoreOptions(false);
        setAnchorEl(null);
    };

    return (
        <div className="MoreOption" onClick={e => e.stopPropagation()}>
            <MoreOption isOpenOptions={isMoreOptions} onClick={e => handleOptionsClick(e)} />
            <OptionDropDown
                isMoreOptions={isMoreOptions}
                closeMoreOptions={handleOptionsClose}
                childNodes={childNodes}
                anchorEl={anchorEl}
                width={modalWidth}
                margin="0px 0px 0px 4px"
                horizontalBoxPosition="right"
            />
        </div>
    );
};

export default MoreOptionDropDown;
