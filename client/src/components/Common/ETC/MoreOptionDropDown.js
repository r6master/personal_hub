import React, { useState, } from 'react';
import { Menu, MenuItem } from '@mui/material';
import '../Style/Common.css';
import MoreOption from '../Button/MoreOption';

const MoreOptionDropDown = props => {
    const { onMoreOptionClick, childNodes, selectedRowId, currentId } = props;
    const [anchorEl, setAnchorEl] = useState(null);
    const [isMoreOptions, setIsMoreOptions] = useState(false);

    const handleOptionsClick = (e) => {
        onMoreOptionClick();
        setIsMoreOptions(!isMoreOptions);
        setAnchorEl(e.currentTarget);
    }

    const handleOptionsClose = () => {
        setIsMoreOptions(false); 
        setAnchorEl(null);
    }

    const handleChildClick = (childFunc) => {
        setIsMoreOptions(false);
        childFunc();
    }

    return (
        <div className="MoreOption" onClick={e=> e.stopPropagation()}>
            <MoreOption
                isOpenOptions={isMoreOptions} 
                onClick={(e) => handleOptionsClick(e)}
            />
            <Menu
                PaperProps={{className: 'DropDownContainer',}}
                MenuListProps={{className: 'DropDownList',}}
                open={isMoreOptions && selectedRowId === currentId}
                onClose={handleOptionsClose}
                
                anchorEl={anchorEl}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                transitionDuration={{enter: 300, exit: 0}}
            >
                {childNodes.map((childNode,i) => (
                    <MenuItem 
                        key={i}
                        onClick={() => handleChildClick(childNode.onClick)} 
                        className="DropDownItem">
                    {childNode.title}    
                    </MenuItem>
                ))}
            </Menu>
        </div>
    );
};

export default MoreOptionDropDown;
