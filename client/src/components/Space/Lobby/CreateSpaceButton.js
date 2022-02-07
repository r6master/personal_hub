import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../Style/Space.module.css';
import { Stack } from '@mui/material';
import SearchBox from './SearchBox';
import '../Style/Lobby.css';
import PlusIcon from '../../Common/Icon/Plus';
import * as ColorTypes from '../../Common/Style/ColorType';

const CreateSpaceButton = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    return (
        <button className="CreateSpaceContainer">
            <div className="CreateSpaceShadowBox">
                <PlusIcon size={35} color={ColorTypes.MAINBLUE} />
            </div>
            <label className='CreateSpaceLabel'>Create Space</label>
        </button>
    );
};

export default CreateSpaceButton;
