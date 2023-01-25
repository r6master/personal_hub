import * as React from 'react';
import '../Style/Contents.css';
// import Refresh from '../../Common/Icon/Refresh';
import Dropdown from '../../Common/Icon/Dropdown';
import Plus from '../../Common/Icon/Plus';
import ResourceList from '../../Resource/ResourceList';
import CreateBundleContentModal from './CreateBundleContetnModal';
import Notification from '../../Common/ETC/Notification';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContents, resetContents, setContentsPage } from '../../../actions';
import SearchBox from '../../Common/ETC/SearchBox';
import * as commonTypes from '../../type';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import ContentUploadModal from './ContentUploadModal';

const initParam = {
    searchParam: {
        type: null,
        keyword: null,
        creator_name: '',
        company_name: '',
        privacy_level: null,
        duration: null,
        sort_key: 'time_created',
        sort_order: 'DESC',
    },
};

const Contents = props => {
    const dispatch = useDispatch();
    // const [isRefreshing, setIsRefreshing] = React.useState(false);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isUploadOption, setIsUploadOption] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [searchParam, setSearchParam] = React.useState(initParam.searchParam);
    const [keyword, setKeyword] = React.useState('');
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const contents = useSelector(state => state.contents);
    const [isContentUploadModal, setIsContentUploadModal] = React.useState(false);

    React.useEffect(async () => {
        onSearchContents();

        return () => {
            dispatch(resetContents());
        };
    }, []);

    React.useEffect(() => {
        onSearchContents();
    }, [searchParam, contents.page.currentPage]);

    React.useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({ type: element.id, name: element.level });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const onSearchContents = () => {
        dispatch(
            fetchContents(
                searchParam.type,
                searchParam.keyword,
                searchParam.creator_name,
                searchParam.company_name,
                searchParam.privacy_level,
                searchParam.duration,
                searchParam.sort_key,
                searchParam.sort_order,
                contents.page.currentPage,
                contents.page.limit,
            ),
        );
    };

    const handleChangeTypeOption = element => {
        dispatch(resetContents());
        setSearchParam({
            ...searchParam,
            type: element.type ? element.type : null,
        });
        dispatch(setContentsPage(0));
    };

    const handleChangePrivacyLevelOption = element => {
        dispatch(resetContents());
        setSearchParam({
            ...searchParam,
            privacy_level: element.name ? element.name : null,
        });
        dispatch(setContentsPage(0));
    };

    const handleSearch = value => {
        setSearchParam({
            ...searchParam,
            keyword: value,
        });
        dispatch(setContentsPage(0));
    };

    const handleChangeKeyword = value => {
        setKeyword(value);
    };

    const handleResetKeyword = () => {
        setKeyword('');
    };

    // const handleRefresh = () => {
    //     setIsRefreshing(true);
    //     setIsRefreshing(false);
    // };

    const handleNotificationOpen = (message, type) => {
        setNotification({
            open: true,
            message: message,
            type: type,
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className="ContentsMainLayout">
            <div className="TitleBar">
                <label className="Title1 Title">Content</label>
                <div className="ButtonContainer">
                    {/* <button onClick={handleRefresh} className="RefreshButton">
                        <Refresh color={isRefreshing ? '#3E7BFA' : '#B8BEC5'} />
                    </button> */}
                    <div className="UploadFrame">
                        <div className="ButtonContainer">
                            <button
                                className="Headline Upload"
                                onClick={() => {
                                    setIsContentUploadModal(!isContentUploadModal);
                                }}
                            >
                                <Plus size={24} color="#F3F4F5" />
                                Upload
                            </button>
                            <button
                                className={
                                    isUploadOption
                                        ? 'UploadDropdown UploadDropdownON'
                                        : 'UploadDropdown UploadDropdownOFF'
                                }
                                onClick={() => setIsUploadOption(!isUploadOption)}
                            >
                                <div className={isUploadOption ? 'DropDownOn' : 'DropDownOff'}>
                                    <Dropdown size={16} color={'#FFFFFF'} />
                                </div>
                            </button>
                        </div>

                        {isUploadOption && (
                            <div className="DropDownOption">
                                <div
                                    className="Body2 Item"
                                    onClick={() => {
                                        setIsUploadOption(!isUploadOption);
                                        setIsContentUploadModal(!isContentUploadModal);
                                    }}
                                >
                                    File Upload
                                </div>
                                <div
                                    className="Body2 Item"
                                    onClick={() => {
                                        setIsCreateBundleModal(!isCreateBundleModal);
                                        setIsUploadOption(!isUploadOption);
                                    }}
                                >
                                    Contents Bundle
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="ContentSearchBar">
                <SearchBox
                    width="17rem"
                    height="2.5rem"
                    searchType="Search"
                    onKeyPress={handleSearch}
                    keyword={keyword}
                    onChangeKeyword={handleChangeKeyword}
                    onResetKeyword={handleResetKeyword}
                />
                <div className="LeftItem">
                    <BaseSelectBox
                        title="Type"
                        item={commonTypes.CONTENT_TYPE}
                        onChange={handleChangeTypeOption}
                    />
                    <BaseSelectBox
                        title="Privacy Level"
                        item={privacyLevel}
                        onChange={handleChangePrivacyLevelOption}
                    />
                </div>
            </div>
            <div className="Contents">
                <ResourceList
                    // isContentUploadModal={isContentUploadModal}
                    onSetIsAddModalStatus={() => setIsContentUploadModal(!isContentUploadModal)}
                    onSearchContents={onSearchContents}
                />
            </div>
            <ContentUploadModal
                isOpen={isContentUploadModal}
                onClose={() => setIsContentUploadModal(false)}
            />
            <CreateBundleContentModal
                isOpen={isCreateBundleModal}
                onClose={() => setIsCreateBundleModal(!isCreateBundleModal)}
                onNotificationOpen={handleNotificationOpen}
                onSearchContents={onSearchContents}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
};

export default Contents;
