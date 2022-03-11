import React, { useEffect, useState } from 'react';
import '../Style/Lobby.css';
import PlusIcon from '../../Common/Icon/Plus';
import * as ColorTypes from '../../Common/Style/ColorType';

const CreateSpaceButton = (props) => {
    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    return (
        <button className="CreateSpaceContainer" onClick={props.onClick}>
            <div className="CreateSpaceShadowBox">
                <PlusIcon size={35} color={ColorTypes.MAINBLUE} />
            </div>
            <label className='CreateSpaceLabel'>Create Space</label>
        </button>
    );
};

export default CreateSpaceButton;
