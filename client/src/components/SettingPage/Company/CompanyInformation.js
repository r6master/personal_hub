import * as React from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import TrashButton from '../../Common/Button/Trash';
import PlanSelectBox from './Plan';
import SearchBox from '../../Common/ETC/SearchBox';
import UserAvatar from '../../Common/Info/UserAvatar';
import '../Style/Company.css';
import axios from 'axios';
import { checkTokenExpire, fetchToken } from '../../../utils/auth';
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
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import PrivacyLevels from './PrivacyLevels';

const CompanyInformation = props => {
    const { company, onFetchCompany, onNotificationOpen, isSystemAdmin } = props;
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const history = useHistory();
    const [isMoreOption, setIsMoreOption] = React.useState(false);
    const [user, setUser] = React.useState(null);
    const [keyword, setKeyword] = React.useState('');
    const [isEdit, setIsEdit] = React.useState(false);
    const [isSave, setIsSave] = React.useState(false);
    const [isEditLogo, setIsEditLogo] = React.useState(false);
    const [addUser, setAddUser] = React.useState({});
    const [searchManagerList, setSearchManagerList] = React.useState([]);
    const [searchManagerParam, setSearchManagerParam] = React.useState({
        company_id: null,
        keyword: null,
        limit: 5,
    });
    const [values, setValues] = React.useState({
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
        setSearchManagerParam({
            ...searchManagerParam,
            company_id: company.id,
        });
        setValues({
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
            content_privacy_levels: company.content_privacy_levels
        });

        systemPrivacyLevels.current = company.system_privacy_levels;
    }, [company]);

    if(!values.company_id) {
        //데이터가 초기화 되지 않았을때 렌더링 방지
        return null;
    }

    const fetchCompanyManager = async paramSearch => {
        const { headers } = await checkTokenExpire();
        const request = await axios.get(`/api/company_manager_assignable_users`, {
            params: {
                company_id: paramSearch.company_id,
                keyword: paramSearch.keyword,
                limit: paramSearch.limit,
            },
            headers,
        });
        return request;
    };

    const handleInputChange = prop => event => {
        setIsSave(true);
        setValues({
            ...values,
            [prop]: event.target.value,
        });
    };

    const handleChangeThumbnail = async thumbnailFile => {
        setIsSave(true);
        setThumbnailUrl(URL.createObjectURL(thumbnailFile));
        setValues({
            ...values,
            is_logo_changed: true,
            blob: await getBase64Async(thumbnailFile),
        });
    };

    const handleLogoEditorOpen = () => {
        setIsEditLogo(!isEditLogo);
    };

    const handleThumbnailRemove = event => {
        setThumbnailUrl('/icon/image.png');
        setValues({
            ...values,
            is_logo_changed: true,
            blob: null,
        });
        setIsSave(true);
    };

    const handleOnPremFunction = (optionType) => {
        setIsSave(true);
        setValues({
            ...values,
            is_allow_onprem_function: !values.is_allow_onprem_function,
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
        if (values.name.length === 0) {
            isValidate = false;
        }
        if(values.space_privacy_levels.length === 0 || values.content_privacy_levels.length === 0) {
            isValidate = false;
        }

        if(!isValidate) {
            onNotificationOpen({
                open: true,
                message: 'Please check all required(*) fields',
                type: 'error',
            });
        } else {
            const request = await axios.put(
                '/api/company',
                {
                    ...values,
                    time_from: new Date(values.time_from).toISOString(),
                    time_to: new Date(values.time_to).toISOString(),
                },
                await checkTokenExpire(),
            );
            const { is_success } = request.data;
    
            if (is_success) {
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

    const handleDelete = async user_id => {
        const request = await axios.delete('/api/company_manager_user', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { user_id: user_id },
        });

        const { is_success } = request.data;

        if (is_success) {
            onNotificationOpen({
                open: true,
                message: 'Magager deleted from company',
                type: 'success',
            });
            handleCancel();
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
        setKeyword(value);
    };

    const handleAddManager = async user => {
        const request = await axios.put(
            '/api/company_manager_user',
            { user_id: user.id },
            await checkTokenExpire(),
        );

        const { is_success } = request.data;
        if (is_success) {
            onNotificationOpen({
                open: true,
                message: 'Manager successfully addes',
                type: 'success',
            });
            setSearchManagerList([]);
            setKeyword('');
            handleCancel();
        }
    };

    const handleSearchManagerList = async value => {
        setKeyword(value);
        setSearchManagerList([]);
        if (value === '') return;

        let searchOption = searchManagerParam;
        let resultSearchList = [];
        searchOption = {
            ...searchOption,
            keyword: value,
        };

        let spacesData = await fetchCompanyManager(searchOption);
        const { is_success, result } = spacesData.data;
        setAddUser(result.users[0]);
        if (is_success) {
            result.users.map(element => {
                resultSearchList.push(
                    <button className="SearchList" onClick={() => handleAddManager(element)}>
                        <UserAvatar user={element} />
                        <div className="SearchTitle UserSearchTitle">
                            <div className="UserName SmallTitle">
                                {element.first_name + ' ' + element.last_name}
                            </div>
                            <div className="Email Caption2">{element.email}</div>
                        </div>
                    </button>,
                );
            });
        }
        setSearchManagerList(resultSearchList);
    };

    const handleOnPressAddManager = () => {
        if (!addUser) return;
        setKeyword(addUser.email);
        setSearchManagerList([]);
    };
    
    const handlePrivacyLevelChange = (type, updatedValue) => {
        setValues({
            ...values,
            [type]: updatedValue
        });
        setIsSave(true);
    }

    const renderManagerItems = managerList => {
        return (
            <ul className="ManagerList">
                {managerList.map(manager => (
                    <li key={manager.id} className="ManagerListUser">
                        <div className="UserInfo">
                            <div className="Avatar">
                                <UserAvatar user={manager} />
                            </div>
                            <div className="UserLabel">
                                <label className="UserName SmallTitle">{`${manager.first_name} ${manager.last_name}`}</label>
                                <label className="Email Caption2">{`${manager.email}`}</label>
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
                                    <div className="DropBox" onMouseLeave={handleFilterOpenClick}>
                                        <a
                                            key="UserRemove"
                                            data-value="UserRemove"
                                            id="UserRemove"
                                            onClick={() => {
                                                handleDelete(manager.id);
                                            }}
                                        >
                                            Unassign Manager
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <div className="CompanyInformationContainer">
            {isSystemAdmin && (
                <div className="Container">
                    <ArrowLeft size={34} onClick={() => history.go(0)} />
                </div>
            )}
            <div className="CompanyContainer Container">
                <div className="Content">
                    <div className="InformationContainer">
                        <label className="SmallTitle">Basic Information</label>
                        <div className="Information">
                            <div className="InputBox">
                                <input
                                    disabled={!isEdit}
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="name(*)"
                                    value={values.name}
                                    onChange={handleInputChange('name')}
                                />
                                <input
                                    disabled={!isEdit}
                                    type="text"
                                    id="description"
                                    name="description"
                                    placeholder="description"
                                    value={values.description}
                                    onChange={handleInputChange('description')}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="PlanContainer">
                        <label className="SmallTitle">Plan</label>
                        <div className="SelectBox">
                            <PlanSelectBox
                                disabled={!isEdit || !isSystemAdmin}
                                planID={values.plan_id}
                                onClick={(prop, value) => {
                                    handleInputChange(prop)({ target: { value: value } });
                                }}
                            />
                        </div>
                        <div className="DatePicker">
                            <DatePicker
                                disabled={!isEdit || !isSystemAdmin}
                                placeholderText="From"
                                selected={values.time_from}
                                onChange={date => {
                                    return (
                                        setValues({ ...values, time_from: date }), setIsSave(true)
                                    );
                                }}
                            />
                            <label className="SmallTitle"> ~ </label>
                            <DatePicker
                                disabled={!isEdit || !isSystemAdmin}
                                placeholderText="To"
                                selected={values.time_to}
                                onChange={date => {
                                    return setValues({ ...values, time_to: date }), setIsSave(true);
                                }}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="SmallTitle">Features</label>
                        <div className='SettingGroup'>
                            <PrivacyLevels
                                disabled={!isEdit}
                                title={'Space'}
                                systemPrivacyLevels={systemPrivacyLevels.current}
                                privacyLevels={values.space_privacy_levels}
                                onPrivacyLevelChange={handlePrivacyLevelChange}
                            />
                        </div>
                        <div className='SettingGroup'>
                            <PrivacyLevels
                                disabled={!isEdit}
                                title={'Content'}
                                systemPrivacyLevels={systemPrivacyLevels.current}
                                privacyLevels={values.content_privacy_levels}
                                onPrivacyLevelChange={handlePrivacyLevelChange}
                            />
                        </div>

                        <div className='SettingGroup'>
                            <label className='SettingSubTitle'>On-Premise Functions</label>
                            <Checkbox
                                disabled={!isEdit || !isSystemAdmin} 
                                checked={values.is_allow_onprem_function}
                                onChange={handleOnPremFunction}
                                optionType="is_allow_onprem_function"
                            >
                                Allow
                            </Checkbox>
                        </div>
                    </div>
                </div>
                <div className="ThumbnailBox">
                    <img alt="resource-thumbnail" src={thumbnailUrl} />
                    {isEdit && (
                        <div>
                            {/* <CameraButton onChange={handleChangeThumbnail} /> */}
                            <IconButton component="span" onClick={handleLogoEditorOpen}>
                                <Camera />
                            </IconButton>
                            {values.blob !== null && (
                                <TrashButton color="#FF3B3B" onClick={handleThumbnailRemove} />
                            )}
                        </div>
                    )}
                </div>
            </div>
            <div className="ButtonFrame">
                {isEdit && (
                    <ButtonBaseFrame
                        title="Cancel"
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleCancel}
                        baseColor="#979797"
                        width="1rem"
                        height="30px"
                        fontSize="0.8rem"
                    />
                )}
                {!isEdit && (
                    <ButtonBaseFrame
                        title="Edit"
                        isOutlined={true}
                        isLoading={false}
                        onClick={() => {
                            setIsEdit(true);
                        }}
                        baseColor="#3E7BFA"
                        width="1rem"
                        height="30px"
                        fontSize="0.8rem"
                    />
                )}
                {isEdit && (
                    <ButtonBaseFrame
                        isDisabled={!isSave}
                        title="Save"
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleSave}
                        baseColor="#3E7BFA"
                        width="1rem"
                        height="30px"
                        fontSize="0.8rem"
                    />
                )}
            </div>
            <div className="Container">
                <label className="SmallTitle">Manager</label>
                <div className="ManagerSelectBox">
                    <SearchBox
                        width={'20rem'}
                        searchType={'User'}
                        onSearchList={handleSearchManagerList}
                        searchList={searchManagerList}
                        keyword={keyword}
                        onChangeKeyword={handleChangeManagerKeyword}
                        onKeyPress={handleOnPressAddManager}
                        dropBoxTopPosition="37rem"
                    />
                    {company.managers && (
                        <div className="SelectSearchItem">
                            {renderManagerItems(company.managers)}
                        </div>
                    )}
                </div>
            </div>
            <div className="Container">
                <label className="SmallTitle">{`User: ${company.user_count}`}</label>
            </div>
            <LogoEditorModal
                isOpen={isEditLogo}
                onClose={handleLogoEditorOpen}
                onChangeThumbnail={handleChangeThumbnail}
                currentLogo={company.logo_url}
            />
        </div>
    );
};

export default CompanyInformation;
