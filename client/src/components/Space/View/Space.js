import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector, connect } from 'react-redux';
import styles from '../Style/Space.module.css';
import { setSpaceData, resetSpace, resetSpaceChat, resetStream } from '../../../actions';
import SearchIcon from '@mui/icons-material/Search';
import { Stack, Typography, IconButton, Avatar, InputBase } from '@mui/material';
import {
    EndSpaceButtonStyle,
    SpaceButtonStyle,
    PlusStyle,
    MyToolStyle,
    UserListStyle,
} from '../Style/SpaceStyle';
import AddIcon from '@mui/icons-material/Add';
import PhoneDisabledIcon from '@mui/icons-material/PhoneDisabled';
import PropTypes from 'prop-types';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import { useParams, useHistory } from 'react-router-dom';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import CheckPassword from '../../Modals/CheckPassword';
import { subscribeSocket, unsubscribeSocket, joinSocket, chatSocket } from '../socket';
import SpaceLogo from '../../Common/Icon/SpaceLogo';
import SpaceIcon from '../../Common/Icon/Space';
import ContentPlusIcon from '../../Common/Icon/ContentPlus';
import BaseFrame from '../../Common/Button/BaseFrame';
import CopyButton from '../../Common/Button/Copy';
import ChatButton from '../../Common/Button/Chat';
import * as ColorTypes from '../../Common/Style/ColorType';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import WebRTC from './WebRTC/WebRTC';
import Chat from './Chat/Chat';
import { leaveConnectSokcet, unsubscribeConnection } from '../webrtcSocket';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';

const Space = props => {
    const dispatch = useDispatch();
    const history = useHistory();
    const spaces = useSelector(state => state.spaces);
    const streams = useSelector(state => state.spaces.streams);
    const [keyword, setKeyword] = useState();
    const [isContentsBar, setIsContentsBar] = useState(false);
    const [isChat, setIsChat] = useState(false);
    const [isMute, setIsMute] = useState(false);
    const [isArCAM, setIsArCAM] = useState(false);
    const [value, setValue] = React.useState(0);
    const { address, user_id } = useParams();
    const current_user = useSelector(state => state.current_user);

    useEffect(async () => {
        if (address === null) {
            history.push(`/space/lobby`);
        }
        joinSpace(address, user_id);
    }, [dispatch]);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {
        };
    }, []);


    return (
        <>
            
        </>
    );
};

export default Space;
