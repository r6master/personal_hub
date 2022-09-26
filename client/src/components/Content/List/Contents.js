import * as React from 'react';
import '../Style/Contents.css';
import Refresh from '../../Common/Icon/Refresh';
import Dropdown from '../../Common/Icon/Dropdown';
import Plus from '../../Common/Icon/Plus';
import ResourceList from '../../Resource/ResourceList';
import CreateBundleContentModal from './CreateBundleContetnModal';
import Notification from '../../Common/ETC/Notification';
import AutoChapterCapturingModal from './AutoChapterCapturingModal'

const Contents = props => {
    const [isRefreshing, setIsRefreshing] = React.useState(false);
    const [isCreateBundleModal, setIsCreateBundleModal] = React.useState(false);
    const [isUploadOption, setIsUploadOption] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        return () => {};
    }, []);

    const handleRefresh = () => {
        setIsRefreshing(true);
        setIsRefreshing(false);
    };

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
                    <button onClick={handleRefresh} className="RefreshButton">
                        <Refresh color={isRefreshing ? '#3E7BFA' : '#B8BEC5'} />
                    </button>
                    <div className="UploadFrame">
                        <div className="ButtonContainer">
                            <button className="Headline Upload">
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
                                <div className="Body2 Item">File Upload</div>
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
            <div className="Contents">
                <ResourceList />
            </div>
            <CreateBundleContentModal
                isOpen={isCreateBundleModal}
                onClose={() => setIsCreateBundleModal(!isCreateBundleModal)}
                onNotificationOpen={handleNotificationOpen}
            />
            <AutoChapterCapturingModal 
                isOpen={true}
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
