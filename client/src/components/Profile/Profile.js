import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { Badge, Button } from '@mui/material';
import UserAvatar from '../Common/ETC/UserAvatar';
import PasswordEye from '../Common/Button/PasswordEye';
import EditBadge from '../Common/Button/EditBadge';
import OptionDropDown from '../Common/ETC/OptionDropDown';
import Picture from '../Common/Icon/Picture';
import Trash from '../Common/Icon/Trash2';
import MessageBox from '../Common/Modal/MessageBox';
import InfoNotification from '../Common/ETC/InfoNotification';
import SelectBaseFrame from '../Common/SelectBox/BaseFrameV2'
import * as firebase from '../../utils/firebaseStore';


import { changeUserProfileUrl, deleteUserProfileUrl } from '../../actions';

import { setToken, setRefreshToken, checkTokenExpire, fetchToken } from '../../utils/auth';
import { getBase64Async } from '../../utils/getBase64Async';
// import AvatarEditorModal from '../Modals/AvatarEditorModal';
// import ProfileSecurity from './ProfileSecurity';
import './Style/Profile.css';
import { languageList } from '../../constants/dropDownMenuItem';

const Profile = props => {
    const dispatch = useDispatch();
    const fileRef = React.useRef(null);
    const current_user = useSelector(state => state.current_user.data);
    const transcriptLang = useSelector(state => state.current_user.data.transcript_lang)
    
    const [isShowPassword, setIsShowPassword] = React.useState(false);
    const [isSaveActivate, setIsSaveActivate] = React.useState(false);
    const [password, setPassword] = React.useState('');
    const [newPassword, setNewPassword] = React.useState('');
    const [passwordError, setPasswordError] = React.useState('');
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isEditDropOpen, setIsEditDropOpen] = React.useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
    const [notification, setNotification] = React.useState({ isOpen: false, isSuccess: false, message: '' });
    const [selectedLanguage, setSelectedLanguage] = React.useState('')

    React.useEffect(()=> {
        if(transcriptLang){
            const targetLang = languageList.find(language => {
               return language.languageCode === transcriptLang
            })
            if(targetLang){
                setSelectedLanguage(targetLang)
            }
        }
    },[transcriptLang])

    React.useEffect(() => {
        if (password.length > 0 && newPassword.length > 7) {
            setIsSaveActivate(true)
        } else {
            setIsSaveActivate(false)
        }

        if (password.length == 0 && newPassword.length === 0 && transcriptLang !== selectedLanguage.languageCode){
            setIsSaveActivate(true)
        }
    }, [password, newPassword]);

    React.useEffect(() => {
        if (transcriptLang !== selectedLanguage.languageCode) {
            setIsSaveActivate(true)
        } else {
            setIsSaveActivate(false)
        }
    }, [selectedLanguage]);

    const saveBtnStyle = {
        borderRadius: '21px',
        padding: '12px 24px',
        textTransform: 'none',
        backgroundColor: '#3E7BFA',
        boxShadow: 'none',
    }

    const handleEyeClick = () => {
        setIsShowPassword(!isShowPassword);
    }

    const handleBadgeClick = (e) => {
        setIsEditDropOpen(true);
        setAnchorEl(e.currentTarget);
    }

    const handleEditDropClose = () => {
        setIsEditDropOpen(false);
        setAnchorEl(null);
    }

    const handleImageChange = async (e) => {
        if (!e.target.files) return;
        dispatch(changeUserProfileUrl({ imageFile: await getBase64Async(e.target.files[0]), is_avatar_changed: true, currentUser: current_user }))

    }

    const handleImageUploadClick = () => {
        if (!fileRef.current) return;
        fileRef.current.click();
    }

    const handleRemoveProfile = () => {
        dispatch(deleteUserProfileUrl({ currentUser: current_user }))
    }


    const renderEditOptions = () => {
        let result = [];
        result.push({
            title: <div className="ProfileImageEditDropItem Body1">
                <Picture />Choose from library
            </div>,
            onClick: () => handleImageUploadClick()
        },
            // {
            //     title: <div className="ProfileImageEditDropItem Body1">
            //         <Camera size="20" color="#4C4C4C" />Take photo
            //     </div>,
            //     onClick: () => handleTakePhoto()
            // }, 
            {
                title: <div className="ProfileImageEditDropItem Body1" style={{ color: '#FF6565' }}>
                    <Trash size="20" color="#FF6565" />Remove current picture
                </div>,
                onClick: () => handleRemoveProfile()
            });
        return result;
    }

    const handleSaveClick = async () => {
        if(password && newPassword){
            const request = await axios.put('/api/update_password', { current_password: password, new_password: newPassword }, await checkTokenExpire());
            const { is_success, message } = request.data;
            if (is_success) {
                setNewPassword('');
                setPassword('');
                setPasswordError('');
                setNotification({ isOpen: true, isSuccess: true, message: 'Changed successfully' })
            } else {
                if (message.includes('The current password you entered is incorrect')) {
                    setPasswordError('Incorrect password')
                } else {
                    setPasswordError(message);
                }
            }
        }

        // transcript language가 변경됐다면
        if(transcriptLang !== selectedLanguage.languageCode){
            const request = await axios.put('/api/profile',{
                id: current_user.id,
                profile_url: current_user.profile_url,
                first_name: current_user.first_name,
                last_name: current_user.last_name,
                title: current_user.title,
                telephone: current_user.telephone,
                transcript_lang: selectedLanguage.languageCode}, await checkTokenExpire());
            const {is_success , message} = request.data;

            if(is_success){
                setNotification({ isOpen: true, isSuccess: true, message: 'Changed transcript language successfully' })
            } else {
                console.error(message)
            }

        }

    }

    const handleLogout = async () => {
        setToken('');
        setRefreshToken('');
        window.location.href = '/';
        await axios.put('/api/logout', {email: current_user.email});

        //set null time status
        await firebase.setLoginStatus(current_user.email);
    }

    const handleDeleteClick = () => {
        setIsDeleteModalOpen(!isDeleteModalOpen);
    }

    const handleDeleteAccount = async () => {
        const request = await axios.delete('/api/profile', { headers: { Authorization: `Bearer ${fetchToken()}` } });
        const { is_success, message } = request.data;
        if (is_success) {
            handleLogout();
        } else {
            console.log(message)
        }
    }

    const handlePasswordChange = (e, type) => {
        let value = e.target.value
        switch (type) {
            case 'current':
                setPassword(value);
                return
            case 'new':
                setNewPassword(value)
                return
        }
    }

    const handleEnterPress = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
        }
    }

    const handleLanguageSelect = (language) => {
        setSelectedLanguage(language);
    }

    const renderLeftContent = (
        <div className="ProfileInfoBox">
            <div className="ProfileInfoItem">
                <label className="ButtonText4">First Name</label>
                <div className="InputText">{current_user.first_name}</div>
            </div>
            <div>
                <div className="ProfileInfoItem">
                    <label className="ButtonText4">Email</label>
                    <div className="InputText">{current_user.email}</div>
                </div>
                <div className="HelperText Caption2">
                    <div>&nbsp;</div>
                </div>
            </div>
            <div className="ProfileInfoItem">
                <label className="ButtonText4">Title</label>
                <div className="InputText">{current_user.title ? current_user.title : <div>&nbsp;</div>}</div>
            </div>
            <div className='TranscriptSelectBox'>
                <label className="ButtonText4">Transcript Language</label>
                <div className="InputText">
        
                <SelectBaseFrame
                    title="Please select language"
                    item={languageList}
                    value={selectedLanguage}
                    onChange={handleLanguageSelect}
                    width={'180px'}
                    isHideAll={true}
                />

                </div>
            </div>
        </div>
    )

    const renderRightContent = (
        <div className="ProfileInfoBox">
            <div className="ProfileInfoItem">
                <label className="ButtonText4">Last Name</label>
                <div className="InputText">{current_user.last_name}</div>
            </div>
            <div>
                <div className="ProfileInfoItem">
                    <label className="ButtonText4">Current Password</label>
                    <form className="PasswordInput">
                        <input
                            className="InputText"
                            value={password}
                            onChange={(e) => handlePasswordChange(e, 'current')}
                            type="password"
                            autoComplete='off'
                            onKeyDown={(e) => handleEnterPress(e)} />
                    </form>
                </div>
                <div className="HelperText Caption2">
                    {passwordError.length ?
                        passwordError : <div>&nbsp;</div>}
                </div>
            </div>
            <div className="ProfileInfoItem">
                <label className="ButtonText4">New Password</label>
                <div className="NewPasswordInput">
                    <form className="PasswordInput">
                        <input
                            className="InputText"
                            value={newPassword}
                            onChange={(e) => handlePasswordChange(e, 'new')}
                            type={isShowPassword ? "text" : "password"}
                            autoComplete='off'
                            onKeyDown={(e) => handleEnterPress(e)} />
                    </form>
                    <PasswordEye isShow={isShowPassword} onClick={handleEyeClick} openColor="#000000" closeColor="#7F7F7F" size={24} value={newPassword} />
                </div>
            </div>
        </div>
    )

    return (
        <div className="ProfileContainer">
            <div className="ProfileTitle">
                <span className="LargeTitle">Profile</span>
            </div>
            <div className="ProfilePageLayout">
                <div className="ProfileContent">
                    <div className="ProfileAvatar">
                        <Badge
                            overlap="circular"
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            badgeContent={<EditBadge size={40} color="white" bgColor="#3E7BFA" onClick={handleBadgeClick} />}
                        >
                            <UserAvatar user={current_user} size={150} isAvatarTooltip={false} />
                        </Badge>
                    </div>
                    <div className="ProfileInfo">
                        {renderLeftContent}
                        {renderRightContent}
                    </div>
                    <div className="ProfileButtonContainer">
                        <Button variant="contained" onClick={handleSaveClick} sx={{ ...saveBtnStyle }}
                            disabled={!isSaveActivate}
                        >
                            <span className="ButtonText1">Save</span>
                        </Button>
                    </div>
                    <div className="ProfileDeleteContainer">
                        <div className="LogOutBtn ButtonText3" onClick={handleLogout}>
                            Log out
                        </div>
                        <div className="AccountDeleteBtn ButtonText3" onClick={handleDeleteClick}>Delete Account</div>
                    </div>
                </div>
            </div>
            <OptionDropDown isMoreOptions={isEditDropOpen} closeMoreOptions={handleEditDropClose}
                childNodes={renderEditOptions()} anchorEl={anchorEl} margin="8px 0px 0px 8px" horizontalBoxPosition="left"
            />
            <input type="file" accept="image/*" ref={fileRef} onChange={handleImageChange} style={{ display: 'none' }} />
            <MessageBox title="Delete Account" description="Would you like to delete the Account?"
                isOpen={isDeleteModalOpen} onClick={handleDeleteAccount}
                buttonText1={<span style={{ color: '#FF6565' }}>Delete</span>}
                buttonCount={2}
                onCancel={handleDeleteClick}
            />
            <InfoNotification isOpen={notification.isOpen} onOpen={(value) => setNotification({ ...notification, isOpen: value })} text={notification.message} isSuccess={notification.isSuccess} />
        </div>
    );
}

export default Profile;