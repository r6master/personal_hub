import * as React from 'react';
import '../Style/Contents.css';
import Refresh from '../../Common/Icon/Refresh';
import Dropdown from '../../Common/Icon/Dropdown';
import Plus from '../../Common/Icon/Plus';
import ResourceList from '../../Resource/ResourceList';
import CreateBundleContentModal from './CreateBundleContetnModal'

const Spaces = props => {
    const {} = props;
    const [isRefreshing, setIsRefreshing] = React.useState(false);
    const [isUploadOption, setIsUploadOption] = React.useState(false);

    React.useEffect(() => {
        return () => {};
    }, []);

    const handleRefresh = () => {
        setIsRefreshing(true);
        setIsRefreshing(false);
    };

    return (
        <div className="ContentsMainLayout">
            <div className="TitleBar">
                <label className="Title1 Title">Contents</label>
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
                                className="UploadDropdown"
                                onClick={() => setIsUploadOption(!isUploadOption)}
                            >
                                <div className={isUploadOption ? 'DropDownOn' : 'DropDownOff'}>
                                    <Dropdown size={16} color="#FFFFFF" />
                                </div>
                            </button>
                        </div>

                        {isUploadOption && (
                            <div className="DropDownOption">
                                <div className="Body2 Item">File Upload</div>
                                <div className="Body2 Item">Contents Bundle</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="Contents">
                <ResourceList />
            </div>
            <CreateBundleContentModal isOpen={true}/>
        </div>
    );
};

export default Spaces;
