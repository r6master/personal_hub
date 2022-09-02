import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../utils/getLocalTime';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import Plus from '../../Common/Icon/Plus';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import ContentSearch from './ContentSearch';
import { useSelector } from 'react-redux';
import Cross from '../../Common/Icon/Cross';
import SampleImage from '../../Common/Icon/SampleImage';
import Camera from '../../Common/Icon/Camera';
import { getBase64Async } from '../../../utils/getBase64Async';

const CreateBundleContentModal = props => {
    const { isOpen, onClose, space, onLoad } = props;
    const [isAddContentMode, setIsAddContentMode] = React.useState(false);
    const [thumbnailUrl, setThumbnailUrl] = React.useState(null);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const thumbnailInputRef = React.useRef();
    const [values, setValues] = React.useState({
        'sub-resource': [],
        title: '',
        description: '',
        privacy_level: null,
        version: 0,
        thumbnail: null,
    });

    React.useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            tempObject.push({ type: element.id, name: element.level });
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const handleClick = () => {};

    const handleChangeThumbnail = async event => {
        setThumbnailUrl(URL.createObjectURL(event.target.files[0]));
        setValues({
            ...values,
            thumbnail: await getBase64Async(event.target.files[0]),
        });
    };

    const handleThumbnailRemove = event => {
        setThumbnailUrl(null);
        setValues({
            ...values,
            thumbnail: null,
        });
    };

    const handleChangeValue = prop => element => {
        setValues({
            ...values,
            [prop]: element.target.value,
        });
    };

    const handleChangePrivacyLevelOption = element => {
        setValues({
            ...values,
            privacy_level: element ? element.type : null,
        });
    };

    const renderAddSubContent = <ContentSearch />;

    const renderContents = (
        <div className="CreateBundleFrame">
            <div className="BoxFrame ContentFrame">
                <label className="Body2 Title">Content</label>
                <button
                    className="ButtonText AddButton"
                    onClick={() => setIsAddContentMode(!isAddContentMode)}
                >
                    <Plus size={16} color="#3E7BFA" />
                    Add Content
                </button>
            </div>
            <div className="BoxFrame TitleFrame">
                <label className="Body2 Title">Title</label>
                <input className="InputText" onChange={handleChangeValue('title')}></input>
            </div>
            <div className="BoxFrame DescriptionFrame">
                <label className="Body2 Title">{`Description(Option)`}</label>
                <textarea
                    className="InputText"
                    onChange={handleChangeValue('description')}
                ></textarea>
            </div>
            <div className="BoxFrame PrivacyLevelFrame">
                <label className="Body2 Title">Privacy Level</label>
                <BaseSelectBox
                    title="Privacy Level"
                    item={privacyLevel}
                    onChange={handleChangePrivacyLevelOption}
                    borderRadius={4}
                    color="#12273D"
                    value={values.privacy_level}
                />
            </div>
            <div className="BoxFrame VersionFrame">
                <label className="Body2 Title">Version</label>
                <div className="VersionBox">
                    <button
                        className="Button"
                        onClick={() => {
                            setValues({
                                ...values,
                                version:
                                    values.version <= 0.1
                                        ? 0
                                        : (parseFloat(values.version) - 0.1).toFixed(1),
                            });
                        }}
                    >
                        <ChevronLeftSmall size={16} color="#12273D" />
                    </button>
                    <label className="InputText VersionText">{values.version}</label>
                    <button
                        className="Button"
                        onClick={() => {
                            setValues({
                                ...values,
                                version: (parseFloat(values.version) + 0.1).toFixed(1),
                            });
                        }}
                    >
                        <ChevronRightSmall size={16} color="#12273D" />
                    </button>
                </div>
            </div>
            <div className="BoxFrame ThumbnailFrame">
                <label className="Body2 Title">{`Thumbnail(Option)`}</label>
                <div className="ThumbnailBox">
                    {thumbnailUrl ? (
                        <>
                            <button
                                className="RemoveThumbnailButton"
                                onClick={handleThumbnailRemove}
                            >
                                <Cross size={10} color="#FFFFFF" />
                            </button>
                            <img src={thumbnailUrl} />
                        </>
                    ) : (
                        <SampleImage size={32} color="#FFFFFF" />
                    )}
                </div>
                <label htmlFor="icon-button-file">
                    <input
                        accept="image/*"
                        id="icon-button-file"
                        type="file"
                        style={{ display: 'none' }}
                        onChange={handleChangeThumbnail}
                        ref={thumbnailInputRef}
                    />
                    <button
                        className="ThumbnailUploadButton"
                        onClick={() => thumbnailInputRef.current.click()}
                    >
                        <Camera size={24} color="#12273D" />
                    </button>
                </label>
            </div>
        </div>
    );

    return (
        <>
            <BaseFrameModal
                title={isAddContentMode ? 'Content' : 'Create Content Group'}
                confirmButtonText={'Save'}
                contents={isAddContentMode ? renderAddSubContent : renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={null}
                onConfirm={null}
                width="43.125rem"
                action={null}
                isDisabled={null}
            />
        </>
    );
};

export default CreateBundleContentModal;
