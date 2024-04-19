import * as React from 'react';
import {
    getManagerAssignableUsers,
    setManagers,
    removeManager,
    updateCompanyInfo,
} from '../../../actions/db';
import TrashButton from '../../Common/Button/Trash';
import PlanSelectBox from './Plan';
import SearchBox from '../../Common/ETC/SearchBox';
import UserAvatar from '../../Common/Info/UserAvatar';
import { getBase64Async } from '../../../utils/getBase64Async';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import HorizontalMenu from '../../Common/Button/HorizontalMenu';
import { useHistory } from 'react-router';
import ArrowLeft from '../../Common/Button/ArrowLeft';
import LogoEditorModal from './LogoEditorModal';
import { IconButton } from '@mui/material';
import Camera from '../../Common/Icon/Camera';
import Checkbox from '../../Common/SelectBox/Checkbox';
import PrivacyLevels from './PrivacyLevels';
import UserSearch from '../../Common/Modal/UserSearch';
import '../Style/Company.css';

const CompanyInformation = props => {
    const { company, onFetchCompany, onNotificationOpen, isSystemAdmin } = props;
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const history = useHistory();
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const [user, setUser] = React.useState(null);
    const [isEdit, setIsEdit] = React.useState(false);
    const [isSave, setIsSave] = React.useState(false);
    const [isOpenAddManager, setIsOpenAddManager] = React.useState(false);
    const [isEditLogo, setIsEditLogo] = React.useState(false);
    const [managerList, setManagerList] = React.useState([]);
    const [companyInfo, setCompanyInfo] = React.useState({
        company_id: null,
        name: '',
        description: '',
        blob: null,
        plan_id: null,
        time_from: null,
        time_to: null,
        is_logo_changed: false,
        is_allow_onprem_function: null,
        system_privacy_levels: [],
        space_privacy_levels: [],
        content_privacy_levels: [],
    });

    const systemPrivacyLevels = React.useRef([]);

    React.useEffect(() => {
        if (company.logo_url) setThumbnailUrl(company.logo_url);
        setCompanyInfo({
            company_id: company.id,
            is_logo_changed: false,
            name: company.name,
            description: company.description,
            blob: company.logo_url,
            plan_id: company.plan_id,
            time_from: Date.parse(company.time_from),
            time_to: Date.parse(company.time_to),
            is_allow_onprem_function: company.is_onprem,
            space_privacy_levels: company.space_privacy_levels,
            content_privacy_levels: company.content_privacy_levels,
        });

        systemPrivacyLevels.current = company.system_privacy_levels;

        setManagerList(company.managers);
    }, [company]);

    if (!companyInfo.company_id) {
        //데이터가 초기화 되지 않았을때 렌더링 방지
        return null;
    }

    const handleInputChange = prop => event => {
        setIsSave(true);
        setCompanyInfo({
            ...companyInfo,
            [prop]: event.target.value,
        });
    };

    const handleChangeThumbnail = async thumbnailFile => {
        setIsSave(true);
        setThumbnailUrl(URL.createObjectURL(thumbnailFile));
        setCompanyInfo({
            ...companyInfo,
            is_logo_changed: true,
            blob: await getBase64Async(thumbnailFile),
        });
    };

    const handleLogoEditorOpen = () => {
        setIsEditLogo(!isEditLogo);
    };

    const handleThumbnailRemove = event => {
        setThumbnailUrl('/icon/image.png');
        setCompanyInfo({
            ...companyInfo,
            is_logo_changed: true,
            blob: null,
        });
        setIsSave(true);
    };

    const handleOnPremFunction = () => {
        setIsSave(true);
        setCompanyInfo({
            ...companyInfo,
            is_allow_onprem_function: !companyInfo.is_allow_onprem_function,
        });
    };

    const handleCancel = () => {
        onFetchCompany(company.id);
        setIsEdit(false);
        setIsSave(false);
    };

    const handleSave = async () => {
        let isValidate = true;
        //validation
        if (companyInfo.name.length === 0) {
            isValidate = false;
        }
        if (
            companyInfo.space_privacy_levels.length === 0 ||
            companyInfo.content_privacy_levels.length === 0
        ) {
            isValidate = false;
        }

        if (!isValidate) {
            onNotificationOpen({
                open: true,
                message: 'Please check all required(*) fields',
                type: 'error',
            });
        } else {
            const result = await updateCompanyInfo({
                ...companyInfo,
                time_from: new Date(companyInfo.time_from).toISOString(),
                time_to: new Date(companyInfo.time_to).toISOString(),
            });

            const { is_success: success } = result;

            if (success) {
                handleCancel();
                onNotificationOpen({
                    open: true,
                    message: 'Company successfully updated',
                    type: 'success',
                });
            } else {
                handleCancel();
                onNotificationOpen({
                    open: true,
                    message: 'Company could not be modified',
                    type: 'error',
                });
            }
        }
    };

    const handleUnassignManager = async user_id => {
        const result = await removeManager([user_id]);

        if (result.success) {
            onNotificationOpen({
                open: true,
                message: 'Magager deleted from company',
                type: 'success',
            });
            
            onFetchCompany(company.id);
            setIsMoreOption(false);
        }
    };

    const handleMoreOptionOpenClick = value => {
        setIsMoreOption(value);
    };

    const handleFilterOpenClick = () => {
        let result = isMoreOption;
        if (isMoreOption) result = false;
        else result = true;
        setIsMoreOption(result);

        if (handleMoreOptionOpenClick !== undefined) handleMoreOptionOpenClick(result);
    };

    const handleChangeManagerKeyword = value => {
        if (value.length > 0) {
            const keyword = value.toLowerCase();
            //apply filter
            const filteredManagers = managerList.filter(
                manager =>
                    manager.email.toLowerCase().includes(keyword) ||
                    manager.first_name.toLowerCase().includes(keyword) ||
                    manager.last_name.toLowerCase().includes(keyword),
            );
            setManagerList(filteredManagers);
        } else {
            setManagerList(company.managers);
        }
    };

    const handleOpenAddManagerModal = () => {
        setIsOpenAddManager(true);
    };

    const handleCloseAddManagerModal = () => {
        setIsOpenAddManager(false);
    };

    const fetchUserList = async keyword => {
        const result = await getManagerAssignableUsers({
            keyword,
            company_id: company.id,
            limit: 5,
        });

        if (result.success) {
            return result.users;
        } else {
            return null;
        }
    };

    const AddManagers = async users => {
        const userIDs = users.map(user => user.id);
        const result = await setManagers(userIDs);

        onFetchCompany(company.id);

        return result.success;
    };

    const handlePrivacyLevelChange = (type, updatedValue) => {
        setCompanyInfo({
            ...companyInfo,
            [type]: updatedValue,
        });
        setIsSave(true);
    };

    const renderManagerItems = managerList => {
        return (
            <ul className="ManagerList">
                {managerList.map(manager => (
                    <li key={manager.id} className="ManagerListUser">
                        <div className="UserRow">
                            <div className="UserInfo">
                                <div className="Avatar">
                                    <UserAvatar user={manager} />
                                </div>
                                <div className="UserLabel">
                                    <label className="TextBold">{`${manager.first_name} ${manager.last_name}`}</label>
                                    <label className="SmallText">{`${manager.email}`}</label>
                                </div>
                            </div>
                            <div className="MoreOption">
                                <HorizontalMenu
                                    onClick={e => {
                                        setUser(manager);
                                        handleFilterOpenClick();
                                    }}
                                />
                                {user && user.id === manager.id && isMoreOption && (
                                    <div
                                        className={
                                            isMoreOption ? 'OptionDropDown' : 'OptionDropDownNone'
                                        }
                                    >
                                        <div
                                            className="DropBox"
                                            onMouseLeave={handleFilterOpenClick}
                                        >
                                            <button
                                                key="UserRemove"
                                                data-value="UserRemove"
                                                id="UserRemove"
                                                onClick={() => {
                                                    handleUnassignManager(manager.id);
                                                }}
                                            >
                                                Unassign Manager
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <div className="CompanyContainer">
            {isSystemAdmin && (
                <div>
                    <ArrowLeft size={34} onClick={() => history.go(0)} />
                </div>
            )}
            <div className="CompanyInfoBox">
                <div className="TextInfoBox">
                    <div>
                        <label className="SubTitle">Company</label>
                        <div className="TitleDescBox">
                            <input
                                disabled={!isEdit}
                                type="text"
                                id="name"
                                name="name"
                                placeholder="name(*)"
                                value={companyInfo.name}
                                onChange={handleInputChange('name')}
                            />
                            <input
                                disabled={!isEdit}
                                type="text"
                                id="description"
                                name="description"
                                placeholder="description"
                                value={companyInfo.description}
                                onChange={handleInputChange('description')}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="SubTitle">Plan</label>
                        <div className="PlanSelectBox">
                            <PlanSelectBox
                                disabled={!isEdit || !isSystemAdmin}
                                planID={companyInfo.plan_id}
                                onClick={(prop, value) => {
                                    handleInputChange(prop)({ target: { value: value } });
                                }}
                            />
                        </div>

                        <div className="PlanDateSelectionBox">
                            <DatePicker
                                className="DatePicker"
                                disabled={!isEdit || !isSystemAdmin}
                                placeholderText="From"
                                selected={companyInfo.time_from}
                                onChange={date => {
                                    return (
                                        setCompanyInfo({ ...companyInfo, time_from: date }),
                                        setIsSave(true)
                                    );
                                }}
                            />
                            <label className="Text"> ~ </label>
                            <DatePicker
                                disabled={!isEdit || !isSystemAdmin}
                                placeholderText="To"
                                selected={companyInfo.time_to}
                                onChange={date => {
                                    return (
                                        setCompanyInfo({ ...companyInfo, time_to: date }),
                                        setIsSave(true)
                                    );
                                }}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="SubTitle">Features</label>
                        <div className="SettingGroup">
                            <PrivacyLevels
                                disabled={!isEdit}
                                title={'Space'}
                                systemPrivacyLevels={systemPrivacyLevels.current}
                                privacyLevels={companyInfo.space_privacy_levels}
                                onPrivacyLevelChange={handlePrivacyLevelChange}
                            />
                        </div>
                        <div className="SettingGroup">
                            <PrivacyLevels
                                disabled={!isEdit}
                                title={'Content'}
                                systemPrivacyLevels={systemPrivacyLevels.current}
                                privacyLevels={companyInfo.content_privacy_levels}
                                onPrivacyLevelChange={handlePrivacyLevelChange}
                            />
                        </div>
                    </div>

                    <div className="SettingGroup">
                        <label className="SettingSubTitle">On-Premise Functions</label>
                        <Checkbox
                            disabled={!isEdit || !isSystemAdmin}
                            checked={companyInfo.is_allow_onprem_function}
                            onChange={handleOnPremFunction}
                            optionType="is_allow_onprem_function"
                        >
                            Allow
                        </Checkbox>
                    </div>
                </div>
                <div className="ThumbnailInfoBox">
                    <img className="Thumbnail" alt="resource-thumbnail" src={thumbnailUrl} />
                    {isEdit && (
                        <div className="ThumbnailButtonBox">
                            <IconButton component="span" onClick={handleLogoEditorOpen}>
                                <Camera />
                            </IconButton>
                            {companyInfo.blob !== null && (
                                <TrashButton color="#FF3B3B" onClick={handleThumbnailRemove} />
                            )}
                        </div>
                    )}
                </div>
            </div>
            <div className="EditButtonBox">
                {isEdit && (
                    <button className="MediumButton Grey" onClick={handleCancel}>
                        Cancel
                    </button>
                )}
                {!isEdit && (
                    <button className="MediumButton White" onClick={() => setIsEdit(true)}>
                        Edit
                    </button>
                )}
                {isEdit && (
                    <button
                        isDisabled={!isSave}
                        className="MediumButton White"
                        onClick={handleSave}
                    >
                        Save
                    </button>
                )}
            </div>
            <div className="ManagerBox">
                <label className="SubTitle">Manager</label>
                <div className="AlignBothEnd">
                    <SearchBox
                        width={'20rem'}
                        searchType={'User'}
                        onChangeKeyword={handleChangeManagerKeyword}
                    />
                    <button className="MediumButton White" onClick={handleOpenAddManagerModal}>
                        Add
                    </button>
                </div>

                {renderManagerItems(managerList)}
            </div>
            <label className="SubTitle">{`User: ${company.user_count}`}</label>
            <LogoEditorModal
                isOpen={isEditLogo}
                onClose={handleLogoEditorOpen}
                onChangeThumbnail={handleChangeThumbnail}
                currentLogo={company.logo_url}
            />
            {isOpenAddManager && (
                <UserSearch
                    title={'Add Manager'}
                    isOpen={isOpenAddManager}
                    handleClose={handleCloseAddManagerModal}
                    handleFetchUsers={fetchUserList}
                    handleAdd={AddManagers}
                />
            )}
        </div>
    );
};

export default CompanyInformation;
