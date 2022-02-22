import * as React from 'react';
import '../Style/Space.css';
import * as ColorTypes from '../../Common/Style/ColorType';

const ToolBar = props => {
    const renderDefaultTools = () => {
        return (
            <>
                <button></button>
                <button></button>
                <button></button>
                <button></button>
                <button></button>
            </>
        );
    };
    return <div className="ToolBarContainer">{renderDefaultTools()}</div>;
};

export default ToolBar;
