import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { Badge, Button } from '@mui/material';
import UserAvatar from '../Common/ETC/UserAvatar';
// import PasswordEye from '../Common/Button/PasswordEye';
import EditBadge from '../Common/Button/EditBadge';
import OptionDropDown from '../Common/ETC/OptionDropDown';
import Picture from '../Common/Icon/Picture';
import Trash from '../Common/Icon/Trash2';
import MessageBox from '../Common/Modal/MessageBox';
import InfoNotification from '../Common/ETC/InfoNotification';
import SelectBaseFrame from '../Common/SelectBox/BaseFrameV2';
import * as firebase from '../../utils/firebaseStore';
import { fetchCurrentUserData, changeUserProfileUrl, deleteUserProfileUrl } from '../../actions';
import { setToken, setRefreshToken, checkTokenExpire, fetchToken } from '../../utils/auth';
import { getBase64Async } from '../../utils/getBase64Async';
import { languageList } from '../../constants/dropDownMenuItem';
import ProfileInfoItem from './ProfileComponents/ProfileInfoItem';
import PasswordModal from './ProfileComponents/PasswordModal';
import styles from './Profile.module.css'
import './Style/Profile.css';
const Profile = props => {
    const dispatch = useDispatch();
    const fileRef = React.useRef(null);
    const current_user = useSelector(state => state.current_user.data);
    const transcriptLang = useSelector(state => state.current_user.data.transcript_lang);

    const [isSaveActivate, setIsSaveActivate] = React.useState(true);
    const [selectedLanguage, setSelectedLanguage] = React.useState('');
    const [profileData, setProfileData] = React.useState({
        first_name: null,
        last_name: null,
        title: null,
        department: null,
        telephone: null,
    });
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isEditDropOpen, setIsEditDropOpen] = React.useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = React.useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
    const [notification, setNotification] = React.useState({
        isOpen: false,
        isSuccess: false,
        message: '',
    });


    React.useEffect( () => {
        //get the latest user profile then store it to redux
         dispatch( fetchCurrentUserData());
    }, []);

    React.useEffect(() => {
        if (current_user) {
            setProfileData({
                first_name: current_user.first_name,
                last_name: current_user.last_name,
                title: current_user.title,
                department: current_user.department,
                telephone: current_user.telephone,
            });
            // setSelectedLanguage({languageCode: current_user.transcript_lang})
        }
    }, [current_user]);

    React.useEffect(() => {
        if (transcriptLang) {
            const targetLang = languageList.find(language => {
                return language.languageCode === transcriptLang;
            });
            if (targetLang) {
                setSelectedLanguage(targetLang);
            }
        }
    }, [transcriptLang]);

    React.useEffect(() => {
        if (transcriptLang !== selectedLanguage.languageCode) {
            setIsSaveActivate(true);
        } else {
            setIsSaveActivate(false);
        }
    }, [selectedLanguage]);

 
    const saveBtnStyle = {
        borderRadius: '21px',
        padding: '12px 24px',
        textTransform: 'none',
        backgroundColor: '#3E7BFA',
        boxShadow: 'none',
    };

    const handleBadgeClick = e => {
        setIsEditDropOpen(true);
        setAnchorEl(e.currentTarget);
    };

    const handleEditDropClose = () => {
        setIsEditDropOpen(false);
        setAnchorEl(null);
    };

    const handleImageChange = async e => {
        if (!e.target.files) return;
        dispatch(
            changeUserProfileUrl({
                imageFile: await getBase64Async(e.target.files[0]),
                is_avatar_changed: true,
                currentUser: current_user,
            }),
        );
    };

    const handleImageUploadClick = () => {
        if (!fileRef.current) return;
        fileRef.current.click();
    };

    const handleRemoveProfile = () => {
        dispatch(deleteUserProfileUrl({ currentUser: current_user }));
    };

    const handleOpenPasswordModal = () => {
        setIsPasswordModalOpen(true);
    };
    const handleClosePasswordModal = () => {
        setIsPasswordModalOpen(false);
    };

    const renderEditOptions = () => {
        let result = [];
        result.push(
            {
                title: (
                    <div className="ProfileImageEditDropItem Body1">
                        <Picture />
                        Choose from library
                    </div>
                ),
                onClick: () => handleImageUploadClick(),
            },
            {
                title: (
                    <div className="ProfileImageEditDropItem Body1" style={{ color: '#FF6565' }}>
                        <Trash size="20" color="#FF6565" />
                        Remove current picture
                    </div>
                ),
                onClick: () => handleRemoveProfile(),
            },
        );
        return result;
    };

    const handleSaveClick = async () => {
        // transcript language가 변경됐다면

        const request = await axios.put(
            '/api/profile',
            {
                id: current_user.id,
                profile_url: current_user.profile_url,
                first_name: profileData.first_name,
                last_name: profileData.last_name,
                title: profileData.title,
                telephone: profileData.telephone,
                department: profileData.department,
                transcript_lang: selectedLanguage.languageCode,
            },
            await checkTokenExpire(),
        );
        const { is_success, message } = request.data;

        if (is_success) {
            setNotification({
                isOpen: true,
                isSuccess: true,
                message: 'Profile updated successfully',
            });
            setIsSaveActivate(false)
        } else {
            console.error(message);
        }
    };

    const handleLogout = async () => {
        setToken('');
        setRefreshToken('');
        window.location.href = '/';
        await axios.put('/api/logout', { email: current_user.email });

        //set null time status
        await firebase.setLoginStatus(current_user.email);
    };

    const handleDeleteClick = () => {
        setIsDeleteModalOpen(!isDeleteModalOpen);
    };

    const handleDeleteAccount = async () => {
        const request = await axios.delete('/api/profile', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
        });
        const { is_success, message } = request.data;
        if (is_success) {
            handleLogout();
        } else {
            console.log(message);
        }
    };

    const handleLanguageSelect = language => {
        setSelectedLanguage(language);
    };

    const handleChangeProfileInput = (event, dataType) => {
       
        const value = event.target.value;

        setProfileData({
            ...profileData,
            [dataType]: value,
        });
        setIsSaveActivate(true)
    };

    const renderLeftContent = (
        <div className="ProfileInfoBox">
            <ProfileInfoItem
                labelText={'First Name'}
                infoData={profileData.first_name}
                onChange={e => handleChangeProfileInput(e, 'first_name')}
            />
            <ProfileInfoItem
                labelText={'Department'}
                infoData={profileData.department}
                onChange={e => handleChangeProfileInput(e, 'department')}
            />
            <ProfileInfoItem
                labelText={'Phone'}
                infoData={profileData.telephone}
                onChange={e => handleChangeProfileInput(e, 'telephone')}
            />
            <div className="TranscriptSelectBox">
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
    );

    const renderRightContent = (
        <div className="ProfileInfoBox">
            <ProfileInfoItem
                labelText={'Last Name'}
                infoData={profileData.last_name}
                onChange={e => handleChangeProfileInput(e, 'last_name')}
            />
            <ProfileInfoItem
                labelText={'Title'}
                infoData={profileData.title}
                onChange={e => handleChangeProfileInput(e, 'title')}
            />
        </div>
    );

    return (
        <div className="ProfileContainer">
            <div className="ProfileTitle">
                <span className="LargeTitle">Profile</span>
            </div>
            <div className="ProfilePageLayout">
                <div className="ProfileContent">
                    <div className="AccountDeleteBtn ButtonText3" onClick={handleDeleteClick}>
                        Delete Account
                    </div>
                    <div className={styles.ProfileHeader}>
                    <div className="ProfileAvatar">
                        <Badge
                            overlap="circular"
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            badgeContent={
                                <EditBadge
                                    size={35}
                                    color="white"
                                    bgColor="#3E7BFA"
                                    onClick={handleBadgeClick}
                                />
                            }
                        >
                            <UserAvatar user={current_user} size={150} isAvatarTooltip={false} />
                        </Badge>
                    </div>
                    <div className={styles.EmailInfoBox}>
                        <label className='SmallTitle' >Email</label>
                        <span className='InputText'>{current_user.email}</span>
                    </div>

                    </div>

                    <div className="ProfileInfo">
                        {renderLeftContent}
                        {renderRightContent}
                    </div>
                    <div className="ProfileButtonContainer">
                        <Button
                            variant="contained"
                            onClick={handleOpenPasswordModal}
                            sx={{ ...saveBtnStyle }}
                            // disabled={!isSaveActivate}
                        >
                            <span className="ButtonText1">Update Password</span>
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleSaveClick}
                            sx={{ ...saveBtnStyle }}
                            disabled={!isSaveActivate}
                        >
                            <span className="ButtonText1">Save</span>
                        </Button>
                    </div>
                    <div className="ProfileDeleteContainer">
                        <div className="LogOutBtn ButtonText3" onClick={handleLogout}>
                            Log out
                        </div>
                    </div>
                </div>
            </div>
            <OptionDropDown
                isMoreOptions={isEditDropOpen}
                closeMoreOptions={handleEditDropClose}
                childNodes={renderEditOptions()}
                anchorEl={anchorEl}
                margin="8px 0px 0px 8px"
                horizontalBoxPosition="left"
            />
            <input
                type="file"
                accept="image/*"
                ref={fileRef}
                onChange={handleImageChange}
                style={{ display: 'none' }}
            />
            <MessageBox
                title="Delete Account"
                description="Would you like to delete the Account?"
                isOpen={isDeleteModalOpen}
                onClick={handleDeleteAccount}
                buttonText1={<span style={{ color: '#FF6565' }}>Delete</span>}
                buttonCount={2}
                onCancel={handleDeleteClick}
            />
            <InfoNotification
                isOpen={notification.isOpen}
                onOpen={value => setNotification({ ...notification, isOpen: value })}
                text={notification.message}
                isSuccess={notification.isSuccess}
            />
            <PasswordModal
                isModalOpen={isPasswordModalOpen}
                onClose={handleClosePasswordModal}
                setNotification={setNotification}
            />
        </div>
    );
};

export default Profile;
