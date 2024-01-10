import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { Badge, Button } from '@mui/material';
import UserAvatar from '../Common/ETC/UserAvatar';
import EditBadge from '../Common/Button/EditBadge';
import OptionDropDown from '../Common/ETC/OptionDropDown';
import Picture from '../Common/Icon/Picture';
import Trash from '../Common/Icon/Trash2';
import MessageBox from '../Common/Modal/MessageBox';
import InfoNotification from '../Common/ETC/InfoNotification';
import SelectBaseFrame from '../Common/SelectBox/BaseFrameV2';
import { fetchCurrentUserData, uploadUserProfileImage, deleteUserProfileImage } from '../../actions';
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
    const [isSaveActivate, setIsSaveActivate] = React.useState(true);
    const [profileData, setProfileData] = React.useState({
        id: '',
        email: '',
        first_name: '',
        last_name: '',
        title: '',
        department: '',
        telephone: '',
        transcript_lang: '',
        profile_url: '',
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
                id: current_user.id,
                email: current_user.email,
                first_name: current_user.first_name,
                last_name: current_user.last_name,
                title: current_user.title,
                department: current_user.department,
                telephone: current_user.telephone,
                transcript_lang: current_user.transcript_lang,
                // transcript_lang_name: findLanguageName(current_user.transcript_lang),
                profile_url: current_user.profile_url,
            });
        }
    }, [current_user]);

    // React.useEffect(() => {
    //     if (transcriptLang) {
    //         const targetLang = languageList.find(language => {
    //             return language.languageCode === transcriptLang;
    //         });
    //         if (targetLang) {
    //             setSelectedLanguage(targetLang);
    //         }
    //     }
    // }, [transcriptLang]);

    // React.useEffect(() => {
    //     if (transcriptLang !== selectedLanguage.languageCode) {
    //         setIsSaveActivate(true);
    //     } else {
    //         setIsSaveActivate(false);
    //     }
    // }, [selectedLanguage]);

 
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

        //파일 업로드 및 상태값 변경
        dispatch(
            uploadUserProfileImage(e.target.files[0]),
        );
    };

    const handleRemoveProfileImage = () => {
        //파일 삭제 및 상태값 변경
        if(profileData.profile_url) {
            dispatch(deleteUserProfileImage());
        }
    };

    const handleLanguageSelect = language => {
        // const langName = findLanguageName(language);
        setProfileData({...profileData, transcript_lang: language});

        setIsSaveActivate(true);
    };

    const handleImageUploadClick = () => {
        if (!fileRef.current) return;
        fileRef.current.click();
    };

    const handleOpenPasswordModal = () => {
        setIsPasswordModalOpen(true);
    };
    const handleClosePasswordModal = () => {
        setIsPasswordModalOpen(false);
    };

    const findLanguageName = languageCode => {
        const result = languageList.find(language => language.languageCode === languageCode);
        // let langName

        return result;
    }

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
                onClick: () => handleRemoveProfileImage(),
            },
        );
        return result;
    };

    const handleSaveClick = async () => {
        const request = await axios.put(
            '/api/profile',
            {
                first_name: profileData.first_name,
                last_name: profileData.last_name,
                title: profileData.title,
                telephone: profileData.telephone,
                department: profileData.department,
                transcript_lang: profileData.transcript_lang,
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
        await axios.put('/api/logout', {id: profileData.id, email: profileData.email});
    }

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
                        value={findLanguageName(profileData.transcript_lang)}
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
                            <UserAvatar user={profileData} size={150} isAvatarTooltip={false} />
                        </Badge>
                    </div>
                    <div className={styles.EmailInfoBox}>
                        <label className='SmallTitle' >Email</label>
                        <span className='InputText'>{profileData?.email}</span>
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
