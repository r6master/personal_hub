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
import ArCamera from './ArCamera';
import Chat from './Chat/Chat';
import {  leaveConnectSokcet, removeVideoElement, unsubscribeConnection } from '../webrtcSocket';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
const Space = props => {
    
    const dispatch = useDispatch();
    const history = useHistory();
    const spaces = useSelector(state => state.spaces);
    const [keyword, setKeyword] = useState();
    const [isCheckPassword, setIsCheckPassword] = useState(false);
    const [isContentsBar, setIsContentsBar] = useState(false);
    const [isChat, setIsChat] = useState(false);
    const [isMute, setIsMute] = useState(false);
    const [value, setValue] = React.useState(0);
    const { address } = useParams();
    const current_user = useSelector(state => state.current_user);

    // const [entryUsers, setEntryUsers] = useState()
    const entryUsers = useRef()
    // const arCameraRef = useRef()
    const dataChannels = useRef({})
    const peerConnections = useRef({})
  
    useEffect(async()=>{ 
        if(spaces.space){
            if(spaces.space.space_entry_users){
                 entryUsers.current = spaces.space.space_entry_users.find((user)=>user.user_id === current_user.data.id)
               
                // let entryUsers = spaces.space.space_entry_users.find((user)=>user.user_id === current_user.data.id)
                // setEntryUsers(entryUsers)
            }
        }
    },[spaces.space, entryUsers])



    useEffect(async () => {
        let result = null;
        result = spaces;

        if (result.space === null) {
            result = await dispatch(fetchSpaceData(null, address));
            if (!result.is_success) {
                history.push(`/space/lobby`);
            }
        }

        if (result.space.is_password) {
            setIsCheckPassword(true, result.space.id, current_user.data.id);
        } else {
            handleCheckPassword(null, result.space.id, current_user.data.id);
        }
    }, [dispatch]);

    useEffect(() => {
        // returned function will be called on component unmount
        return () => {
            unsubscribeSocket();
            unsubscribeConnection();
            leaveConnectSokcet(spaces.space_id,current_user.data.id )
            dispatch(resetSpace());
        
        };
    }, []);


    const toggleStreaming = (type) => {
        let media = document.getElementById(`${type}_${current_user.data.id}`);
        console.log(media,'toogle media')
        if(media) {
          media.srcObject.getTracks().forEach(track=>{
            if (track.kind === type) {
              track.enabled = !track.enabled
              console.log(`${type} is ${track.enabled ? 'enabled': 'disabled'}`);
            }
          })
        }
    } 


    function disconnectWebrtc(userID, currentUser, peerConnections, dataChannels) {
        //check who left the room
        if (userID === currentUser || (currentUser && !userID)) {
          let pcIDs = Object.keys(peerConnections.current);
          for (let i = 0; i < pcIDs.length; i++) {
            peerConnections.current[pcIDs[i]].close();
            peerConnections.current[pcIDs[i]] = null;
          }
          peerConnections.current = {};
    
          // detele all data channels because user(self) left the page
          let dcIDs = Object.keys(dataChannels.current);
          for (let i = 0; i < dcIDs.length; i++) {
            dataChannels.current[dcIDs[i]].close();
            dataChannels.current[dcIDs[i]] = null;
          }
          dataChannels.current = {};
    
          //video
          pcIDs.map((id) => removeVideoElement(id));
          removeVideoElement(userID);
    
        //   localStream = null;
        } else {
          // peer connection
          if (peerConnections.current[userID]) {
            peerConnections.current[userID].close();
            peerConnections.current[userID] = null;
            delete peerConnections.current[userID];
          }
    
          //video
          removeVideoElement(userID);
        }
      }


    const handleCheckPasswordCancel = () => {
        history.push(`/space/lobby`);
    };

    const handleCheckPassword = async (password, spaceID, user_id) => {
        const request = await axios.put(
            '/api/space_join',
            { space_id: spaceID, password: password },
            authorizeRequest(),
        );
        const { is_success } = request.data;
        if (is_success) {
            setIsCheckPassword(false);
            subscribeSocket(dispatch);
            joinSocket(spaceID, user_id);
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
        leaveConnectSokcet(spaces.space.id,current_user.data.id )
        disconnectWebrtc(null,current_user.data.id, peerConnections, dataChannels)
        history.push(`/space/lobby`);
    };

    const handleChatOpen = () =>{
        setIsChat(true);
    }

    const handleChatClose = () =>{
        setIsChat(false);
    }

    const handleMic = () =>{
        if(isMute){
            setIsMute(false);
        }
        else{
            setIsMute(true);
        }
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
                                <div className={styles.LogoLayout}>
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
                                            // text={`${window.location.href.split('=')[0]}=${
                                            //     spaces.space.address
                                            // }`}
                                            text={`${spaces.space.address}`}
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
                                                        key={element.user_id}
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
                                                key={element.user_id}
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
                                    <ChatButton BGColor={ColorTypes.C_3E7BFA} onClick={handleChatOpen} />
                                    <IconButton onClick={handleMic} style={SpaceButtonStyle} component="span">
                                        {isMute ? <MicOffIcon />  : <MicIcon /> }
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
                                        // onClick={''}
                                        onClick={()=> toggleStreaming('video')}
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
                                        onClick={''}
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
                                    {entryUsers.current &&
                                    <ArCamera
                                    entryUsers={entryUsers}
                                    // ref={arCameraRef}
                                    // isVideo={isVideo}
                                    dataChannels={dataChannels}
                                    peerConnections={peerConnections}
                                    disconnectWebrtc={disconnectWebrtc}
                                    />   }                                                                       
                  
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
