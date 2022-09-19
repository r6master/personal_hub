import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import axios from 'axios';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../../actions';
import { checkTokenExpire } from '../../../utils/auth';
import Plus from '../../Common/Icon/Plus';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import ChevronRight from '../../Common/Icon/ChevronRight';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import ContentSearch from './ContentSearch';
import Cross from '../../Common/Icon/Cross';
import SampleImage from '../../Common/Icon/SampleImage';
import Camera from '../../Common/Icon/Camera';
import { getBase64Async } from '../../../utils/getBase64Async';
import NoContent from '../../Common/Icon/NoContent';
import ImageIcon from '../../Common/Icon/Image';
import Model3DIcon from '../../Common/Icon/Model3D';
import PdfIcon from '../../Common/Icon/Pdf';
import CameraRedIcon from '../../Common/Icon/CameraRed';
import VideoIcon from '../../Common/Icon/Video';
import ZipIcon from '../../Common/Icon/Zip';
import DocumentIcon from '../../Common/Icon/Document';
import BundleIcon from '../../Common/Icon/Bundle';
import * as types from '../../type';
import { useDispatch, useSelector } from 'react-redux';
import numberFormatter from '../../../utils/numberFormatter';

const CreateBundleContentModal = props => {
    const { isOpen, onClose, onNotificationOpen } = props;
    const dispatch = useDispatch();
    const [isAddContentMode, setIsAddContentMode] = React.useState(false);
    const [thumbnailUrl, setThumbnailUrl] = React.useState(null);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [editContent, setEditContent] = React.useState({});
    const thumbnailInputRef = React.useRef();
    const [values, setValues] = React.useState({
        sub_resource: [],
        title: '',
        description: '',
        privacy_level: null,
        version: 0,
        thumbnail: null,
    });

    React.useEffect(() => {
        initParam();
        dispatch(fetchPrivacyLevelData());
        return () => {
            dispatch(resetPrivacyLevel());
        };
    }, [isOpen]);

    React.useEffect(() => {
        let tempObject = [];
        privacy_level.map(element => {
            if (element.level.toLowerCase() !== 'group')
                tempObject.push({ type: element.id, name: element.level });
        });
        setPrivacyLevel(tempObject);
        setValues({
            ...values,
            privacy_level: privacy_level.length>0
                ? privacy_level.find(element => element.level.toLowerCase() === 'company').id
                : null,
        });
    }, [privacy_level]);

    const initParam = () => {
        setIsAddContentMode(false);
        setValues({
            sub_resource: [],
            title: '',
            description: '',
            privacy_level: null,
            version: 0,
            thumbnail: null,
        });
    };

    const handleCreateBundleContent = async () => {
        const request = await axios.post('/api/bundle_resource', values, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            initParam();
            onClose();
            onNotificationOpen('Bundle Content has been added successfully', 'success');
        } else {
            onNotificationOpen('Error while creating resource', 'error');
        }
    };

    const handleAddContent = value => {
        let contentList = values.sub_resource.filter(element => element.id !== value.id);
        setValues({
            ...values,
            sub_resource: [...contentList, { ...value, description: '' }],
        });
        setIsAddContentMode(false);
    };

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

    const handleSetSubResouceDescription = value => {
        let contents = values.sub_resource;
        const idx = contents.findIndex(element => element.id === value.id);
        let content = contents[idx];
        content = {
            ...content,
            description: editContent.description,
        };
        contents[idx] = content;
        setValues({
            ...values,
            sub_resource: contents,
        });
        setEditContent(null);
    };

    const handleRemoveSubResouceDescription = content => {
        let contents = values.sub_resource.filter(element => element.id !== content.id);
        setValues({
            ...values,
            sub_resource: contents,
        });
    };

    const handleDisabledButton = () => {
        let result = true;
        if (
            values.title.length > 0 &&
            values.privacy_level !== null &&
            values.sub_resource.length > 0
        ) {
            result = false;
        }
        return result;
    };

    const renderContentIcon = content => {
        switch (content.type) {
            case types.MODEL_TOOL:
                return <Model3DIcon size={38} />;
            case types.AR_CAM_TOOL:
                return <CameraRedIcon size={38} />;
            case types.PDF_TOOL:
                return <PdfIcon size={38} />;
            case types.IMAGE_TOOL:
                return <ImageIcon size={38} />;
            case types.VIDEO_TOOL:
                return <VideoIcon size={38} />;
            case 'zip':
                return <ZipIcon size={38} />;
            case types.BUNDLE_TOOL:
                return <BundleIcon size={38} />;
            case types.PROCEDURE_TOOL:
                return <DocumentIcon size={38} />;
            default:
                return <NoContent size={38} />;
        }
    };

    const renderAddSubContent = (
        <ContentSearch onDoubleClick={handleAddContent} isAddContentMode={isAddContentMode} />
    );

    const renderContents = (
        <div className="CreateBundleFrame">
            <div className="BoxFrame ContentFrame">
                <label className="Body2 Title">Content</label>
                {values.sub_resource && values.sub_resource.length > 0 && (
                    <div className="SelectContentList">
                        {values.sub_resource.map(content => {
                            return (
                                <>
                                    <div
                                        className="SelectContentListItem"
                                        onClick={() => {
                                            if (editContent && editContent.id === content.id)
                                                setEditContent(null);
                                            else
                                                setEditContent({
                                                    id: content.id,
                                                    description: content.description,
                                                });
                                        }}
                                    >
                                        <div className="SelectContentInfo">
                                            <div
                                                className={
                                                    editContent && content.id === editContent.id
                                                        ? 'extensionIconON'
                                                        : 'extensionIconOFF'
                                                }
                                            >
                                                <ChevronRight size={24} color="#060C19" />
                                            </div>
                                            {renderContentIcon(content)}
                                            <div className="Info">
                                                <label className="Body1 Title">
                                                    {content.title}
                                                </label>
                                                <label className="Caption1 Size">
                                                    {content.size &&
                                                        numberFormatter(content.size, 2)}
                                                </label>
                                            </div>
                                        </div>
                                        <button
                                            className="DropdownButtonText RemoveButton"
                                            onClick={() =>
                                                handleRemoveSubResouceDescription(content)
                                            }
                                        >
                                            Remove
                                        </button>
                                    </div>
                                    {editContent && editContent.id === content.id && (
                                        <div className="Extension">
                                            <label className="Body2 Title">{`Description`}</label>
                                            <div className="BoxFrame DescriptionFrame">
                                                <textarea
                                                    className="InputText"
                                                    onChange={e =>
                                                        setEditContent({
                                                            ...editContent,
                                                            description: e.target.value,
                                                        })
                                                    }
                                                    defaultValue={editContent.description}
                                                ></textarea>
                                            </div>
                                            <div className="ActionFrame">
                                                <button
                                                    className="ButtonText"
                                                    onClick={() => {
                                                        setEditContent(null);
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    className="ButtonText"
                                                    onClick={() =>
                                                        handleSetSubResouceDescription(content)
                                                    }
                                                >
                                                    Save
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            );
                        })}
                    </div>
                )}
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
                title={isAddContentMode ? 'Content' : 'Create Content Bundle'}
                confirmButtonText={isAddContentMode ? null : 'Save'}
                contents={isAddContentMode ? renderAddSubContent : renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={() => {
                    onClose();
                    initParam();
                }}
                onConfirm={handleCreateBundleContent}
                width={isAddContentMode ? '49.125rem' : '43.125rem'}
                action={null}
                isDisabled={handleDisabledButton()}
            />
        </>
    );
};

export default CreateBundleContentModal;
