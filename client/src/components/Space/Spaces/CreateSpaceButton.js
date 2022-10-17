import React from 'react';
import '../Style/Spaces.css';
import PlusIcon from '../../Common/Icon/Plus';
import * as ColorTypes from '../../Common/Style/ColorType';

const CreateSpaceButton = props => {
    return (
        <button className="CreateSpaceContainer" onClick={props.onClick}>
            <div className="CreateSpaceShadowBox">
                <PlusIcon size={35} color={ColorTypes.MAINBLUE} />
            </div>
            <label className="CreateSpaceLabel SmallTitle">Create Space</label>
        </button>
    );
};

export default CreateSpaceButton;
