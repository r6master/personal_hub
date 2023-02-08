import React from 'react';
import { Menu, MenuItem } from '@mui/material';
import '../Style/Common.css';

const OptionDropDown = props => {
    const { isMoreOptions, closeMoreOptions, childNodes, anchorEl } = props;

    const handleOptionsClose = () => {
        closeMoreOptions(); 
    }

    const handleChildClick = (childFunc) => {
        closeMoreOptions();
        childFunc();
    }

    return (
        <Menu
            PaperProps={{className: 'DropDownContainer',}}
            MenuListProps={{className: 'DropDownList',}}
            open={isMoreOptions}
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
    );
};

export default OptionDropDown;
