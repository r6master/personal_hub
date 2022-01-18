import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector, connect } from 'react-redux';
import styles from '../Style/Space.module.css';
import { fetchSpaceData, resetSpace, resetSpaceChat } from '../../../actions';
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
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import MicNoneOutlinedIcon from '@mui/icons-material/MicNoneOutlined';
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
import * as ColorTypes from '../../Common/Style/ColorType';
import { CopyToClipboard } from 'react-copy-to-clipboard';
<<<<<<< HEAD
import ArCamera from './ArCamera';
// import space from '../../../../../server/routes/space';
=======
import Chat from './Chat/Chat';
>>>>>>> se_space_screen

const Space = props => {
    const dispatch = useDispatch();
    const history = useHistory();
    const spaces = useSelector(state => state.spaces);
    const [keyword, setKeyword] = useState();
    const [isCheckPassword, setIsCheckPassword] = useState(false);
    const [isContentsBar, setIsContentsBar] = useState(false);
    const [isChat, setIsChat] = useState(false);
    const [value, setValue] = React.useState(0);
    const { space_id } = useParams();
    const current_user = useSelector(state => state.current_user);
    const peerConnections = useRef({})

    const [addVideo, setAddVideo] = useState(false);
    // const [localStream, setLocalStream] = useState(null);

    const iceServers = {
        iceServers: [
          { urls: "stun:stun.services.mozilla.com" },
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun.because-why-not.com:443" },
          {
            urls: "turn:turn1.zinnotech.com",
            credential: "zinnortc",
            username: "zinnortcpw",
          },
        ],
      };

// 임시 코드
    useEffect(async()=>{
        if(spaces.space != null){
            let isControl
             isControl = spaces.space.space_entry_users.filter(user=> user.has_control === true)[0]
             if(isControl){  
                setAddVideo(true)
            }
    }
    },[spaces.space])

    // useEffect(()=>{
    //     console.log(socket)
    // },[socket])


    const onicecandidate = (event, targetId) =>{
        if(event.candidate){
            // socket.emit('relay_candidate',{
            //     type:'candidate',
            //     label: event.candidate.sdpMLineIndex,
            //     id: event.candidate.sdpMid,
            //     candidate: event.candidate.candidate,
            //     spaceID: spaces.space.id,

                // to be determined
                // other: , 
                // target
            // })
        }
    }

    useEffect(()=>{      
        if(spaces.space != null && spaces.space.space_entry_users.length >= 2){
            console.log(spaces.space.space_entry_users)
            console.log('more than two users')
            
            const createdPeerConnection = (targetUser) =>{
                try{
                    if(current_user != targetUser &&
                    !peerConnections.current[targetUser]
                    ) {
                       // create peer connection
                       peerConnections.current[targetUser]= new RTCPeerConnection(iceServers); 
                    }

                    peerConnections.current[targetUser].onicecandidate = (event) => onicecandidate(event, targetUser);
                    // peerConnections.current[targetUser].ontrack = async (event) => onRemoteStreamReceived(event, targetUser);
                    // localStream.getTracks().forEach((track)=>
                    // peerConnections.current[targetUser].addTrack(track, localStream))
                } catch(e){
                    console.log("Error:", e)
                }
            }

            createdPeerConnection(spaces.space.space_entry_users[1].user_id)
            console.log(peerConnections)
        }
        
    },[spaces.space,peerConnections])



    useEffect(async () => {
        let result = null;
        result = spaces;

        if (result.space === null) {
            result = await dispatch(fetchSpaceData(space_id));
            if (!result.is_success) {
                history.push(`/space/lobby`);
            }
        }

        if (result.space.is_password) {
            setIsCheckPassword(true);
        } else {
            handleCheckPassword(null);
        }
    }, [dispatch]);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {
            unsubscribeSocket();
            dispatch(resetSpace());
        };
    }, []);

    const handleCheckPasswordCancel = () => {
        history.push(`/space/lobby`);
    };

    const handleCheckPassword = async password => {
        const request = await axios.put(
            '/api/space_join',
            { space_id: space_id, password: password },
            authorizeRequest(),
        );
        const { is_success } = request.data;
        if (is_success) {
            setIsCheckPassword(false);
            subscribeSocket(dispatch);
            joinSocket(space_id, current_user.data.id);
            chatSocket('message 입니다.', current_user.data.id);
            console.log(request.data,'data')
        } else {
            history.push(`/space/lobby`);
        }
    };

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    function TabPanel(props) {
        const { children, value, index, ...other } = props;

        return (
            <div
                role="tabpanel"
                hidden={value !== index}
                id={`simple-tabpanel-${index}`}
                aria-labelledby={`simple-tab-${index}`}
                {...other}
            >
                {value === index && (
                    <Box sx={{ p: 3 }}>
                        <Typography>{children}</Typography>
                    </Box>
                )}
            </div>
        );
    }

    TabPanel.propTypes = {
        children: PropTypes.node,
        index: PropTypes.number.isRequired,
        value: PropTypes.number.isRequired,
    };

    const onChangeSearch = event => {
        setKeyword(event.target.value);
    };

    const onClickSearch = () => {};
    const handleContentsBar = () => {
        if (isContentsBar) setIsContentsBar(false);
        else setIsContentsBar(true);
    };

    const handleExitSpace = () => {
        dispatch(resetSpaceChat());
        history.push(`/space/lobby`);
    };

    const handleChatOpen = () =>{
        setIsChat(true);
    }

    const handleChatClose = () =>{
        setIsChat(false);
    }

    return (
        <div>
            {isCheckPassword || spaces.space === null ? (
                <CheckPassword
                    visible={true}
                    onClick={handleCheckPassword}
                    onClose={handleCheckPasswordCancel}
                />
            ) : (
                <div className={styles.SpaceLayout}>
                    <div className={styles.a}>
                        <section>
                            <Stack
                                direction="row"
                                justifyContent="flex-start"
                                alignItems="center"
                                spacing={5}
                            >
                                <div class={styles.LogoLayout}>
                                    <SpaceLogo />
                                </div>

                                <Stack>
                                    <Stack
                                        direction="row"
                                        justifyContent="flex-start"
                                        alignItems="center"
                                        spacing={0}
                                    >
                                        <Typography variant="h5">{spaces.space.title}</Typography>
                                        <CopyToClipboard
                                            text={`${window.location.href.split('=')[0]}=${
                                                spaces.space.id
                                            }`}
                                        >
                                            <CopyButton
                                                onClick={() => {
                                                    return;
                                                }}
                                            />
                                        </CopyToClipboard>
                                    </Stack>
                                    <Typography variant="body2">@{spaces.space.email}</Typography>
                                </Stack>
                                <Stack
                                    direction="row"
                                    justifyContent="center"
                                    alignItems="center"
                                    spacing={0.5}
                                    style={UserListStyle}
                                >
                                    {spaces.space !== null &&
                                        spaces.space.space_entry_users.map(element => {
                                            if (element.profile_url === null) {
                                                return (
                                                    <Avatar
                                                        sx={{ bgcolor: element.profile_color }}
                                                        children={
                                                            element.first_name[0] +
                                                            element.last_name[0]
                                                        }
                                                    />
                                                );
                                            }
                                            return (
                                                <Avatar
                                                    alt={
                                                        element.first_name[0] + element.last_name[0]
                                                    }
                                                    src={element.profile_url}
                                                />
                                            );
                                        })}
                                    <Avatar alt={'add'} style={PlusStyle}>
                                        <AddIcon />
                                    </Avatar>
                                </Stack>
                                <Stack
                                    direction="row"
                                    justifyContent="flex-end"
                                    alignItems="center"
                                    spacing={0.5}
                                    style={MyToolStyle}
                                >
                                    <IconButton onClick={handleChatOpen} style={SpaceButtonStyle} component="span">
                                        <ChatOutlinedIcon />
                                    </IconButton>
                                    <IconButton style={SpaceButtonStyle} component="span">
                                        <MicNoneOutlinedIcon />
                                    </IconButton>
                                    <IconButton
                                        style={EndSpaceButtonStyle}
                                        variant="contained"
                                        component="span"
                                        onClick={handleExitSpace}
                                    >
                                        <PhoneDisabledIcon />
                                    </IconButton>
                                </Stack>
                            </Stack>
                        </section>
                        <section>
                            <Stack
                                direction="row"
                                justifyContent="flex-start"
                                alignItems="flex-start"
                                spacing={1}
                            >
                                <Stack
                                    direction="column"
                                    justifyContent="flex-start"
                                    alignItems="flex-start"
                                    spacing={1}
                                >
                                    <BaseFrame
                                        onClick={null}
                                        icon={<SpaceIcon />}
                                        isOutlined={false}
                                        isLoading={false}
                                        width="15rem"
                                        height="2.5rem"
                                        colorType={ColorTypes.LOGOBLUE}
                                        loadingPosition="start"
                                        title="Add Camera (AR)"
                                    />
                                    <BaseFrame
                                        onClick={null}
                                        icon={<ContentPlusIcon />}
                                        isOutlined={false}
                                        isLoading={false}
                                        width="15rem"
                                        height="2.5rem"
                                        colorType={ColorTypes.WHITE}
                                        loadingPosition="start"
                                        title="Add Content"
                                    />
                                </Stack>
                                <div className={styles.Screen}>
                                   { addVideo && current_user ? <ArCamera
                                        // stream={localStream}
                                        targetId={current_user.data.id}
                                    /> 
                                    : null}
                                </div>
                            </Stack>
                        </section>
                    </div>
                    {isChat && <Chat onClose={handleChatClose} />}
                    {isContentsBar && (
                        <div className={styles.b}>
                            <div className={styles.SearchBox}>
                                <InputBase
                                    sx={{ ml: 1, flex: 1 }}
                                    placeholder="Search Space"
                                    inputProps={{ 'aria-label': 'search space' }}
                                    onChange={onChangeSearch}
                                />
                                <IconButton
                                    sx={{ p: '10px' }}
                                    aria-label="search"
                                    onClick={onClickSearch}
                                >
                                    <SearchIcon />
                                </IconButton>
                            </div>

                            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                <Tabs
                                    value={value}
                                    onChange={handleChange}
                                    aria-label="basic tabs example"
                                >
                                    <Tab label="Item One" />
                                    <Tab label="Item Two" />
                                    <Tab label="Item Three" />
                                </Tabs>
                            </Box>
                            <TabPanel value={value} index={0}>
                                Item One
                            </TabPanel>
                            <TabPanel value={value} index={1}>
                                Item Two
                            </TabPanel>
                            <TabPanel value={value} index={2}>
                                Item Three
                            </TabPanel>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Space;
