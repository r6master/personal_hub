import React from 'react';
import BaseFrameModal from './ModalFrame';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import { Button, TextareaAutosize } from '@mui/material';
import Plus from '../../Common/Icon/Plus';
import CrossSmall2 from '../../Common/Icon/CrossSmall2';
import * as commonTypes from '../../type';
import { useSelector } from 'react-redux';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import Camera from '../../Common/Icon/Camera';
import CrossSmall from '../../Common/Icon/CrossSmall';
import Image2 from '../../Common/Icon/Image2';
import { getBase64Async } from '../../../utils/getBase64Async';
import ContentIcon from '../../Common/ETC/ContentIcon';
import numberFormatter from '../../../utils/numberFormatter';

import ContentCutIcon from '@mui/icons-material/ContentCut';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AutoChapterCapturingModal from './AutoChapterCapturingModal';

const ContentUploadModal = props => {
    const { isOpen, onClose } = props;

    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const companyPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'COMPANY'),
    );
    const groupPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'GROUP'),
    );
    const [contentType, setContentType] = React.useState(null);
    const [fileSelectDisabled, setFileSelectDisabled] = React.useState(true);
    const [privacyLevelItemList, setPrivacyLevelItemList] = React.useState([]);
    const [thumbnailSrc, setThumbnailSrc] = React.useState('');
    const [pdfThumbnail, setPdfThumbnail] = React.useState('');
    const [fileName, setFileName] = React.useState('');
    const [isAutoCut, setIsAutoCut] = React.useState(false);
    const [contentData, setContentData] = React.useState({
        company_id: '',
        privacy_level: '',
        privacy_level_description: '',
        updator_id: '',
        description: '',
        name: '',
        size: '',
        thumbnail_file: '',
        title: '',
        blob: '',
        type: '',
        version: 0.1,
        chapter: null,
    });

    const selectFileButtonStyle = {
        color: '#4C4C4C',
        border: `1px solid #E6E6E6`,
        borderRadius: '.5rem',
        padding: '0.5rem 1rem',
        display: 'flex',
        gap: '0.5rem',
        backgroundColor: fileSelectDisabled ? '#F2F2F2' : 'unset',
    };

    const descriptionTextareaStyle = { resize: 'none' };

    React.useEffect(() => {
        initModal();
    }, [isOpen]);
    React.useEffect(() => {
        console.log(contentData);
    }, [contentData]);
    React.useEffect(() => {
        if (contentData.type !== '') {
            setFileSelectDisabled(false);
            setContentData({
                ...contentData,
                name: '',
                size: '',
                thumbnail_file: '',
                blob: '',
                chapter: null,
            });
        }

        if (!contentData.type) {
            setFileSelectDisabled(true);
        }
    }, [contentData.type]);
    React.useEffect(() => {
        console.log(privacyLevelItemList);
    }, [privacyLevelItemList]);

    const initModal = () => {
        setContentType(commonTypes.CONTENT_TYPE.filter(element => element.type !== 'bundle'));

        setPrivacyLevelItemList(
            privacy_level.map(levelInfo => {
                return {
                    ...privacyLevelItemList,
                    type: levelInfo.id,
                    name: levelInfo.level,
                    description: levelInfo.description,
                };
            }),
        );

        setContentData({
            ...contentData,
            company_id: currentUserCompanyID,
            updator_id: currentUserID,
        });
    };

    const resetModal = () => {
        setContentData({
            company_id: '',
            description: '',
            privacy_level: '',
            privacy_level_description: '',
            type: '',
            // privacy_level: privacyLevel['company'],
            name: '',
            size: '',
            thumbnail_file: '',
            title: '',
            blob: '',
            updator_id: '',
            version: 0.1,
            chapter: null,
        });

        setFileName('');
        setThumbnailSrc('');
        setPdfThumbnail('');
        // dispatch(resetPrivacyLevel);
    };

    const getAcceptedFileTypes = () => {
        switch (contentData.type) {
            case 'model':
                return '.zip';
            case 'video':
                return '.avi, .mp4, .mov';
            case 'audio':
                return '.wav, .mp3';
            case 'image':
                return '.png, .jpg';
            case 'pdf':
                return '.pdf';
            default:
                return '.zip';
        }
    };

    const handleClose = () => {
        resetModal();

        onClose();
    };

    const handleChangeInput = prop => async event => {
        console.log(prop, event);
        setContentData({
            ...contentData,
            [prop]: event.target.value,
        });
    };

    const handleChangeContentType = contentType => {
        const { type } = contentType;

        setContentData({
            ...contentData,
            type,
        });
    };

    const handleChangeFile = prop => async event => {
        const sourceFile = event.target.files[0];

        // const data = await getBase64Async(event.target.files[0]);

        if (sourceFile.type === 'application/pdf') {
            const pdfUrl = URL.createObjectURL(sourceFile);
            setPdfThumbnail(pdfUrl);
        }
        setFileName(sourceFile.name.normalize('NFC'));
        setContentData({
            ...contentData,
            title: sourceFile.name.normalize('NFC'),
            size: sourceFile.size, //MB
            blob: sourceFile,
        });
    };

    const handleChangePrivacyLevel = prop => {
        // if (groupPrivacyLevel === prop.type) onGroupModalOpen();
        if (groupPrivacyLevel.id === prop.type) console.log('Group');
        setContentData({
            ...contentData,
            privacy_level: prop.type,
            privacy_level_description: prop.description,
        });
    };

    const handleChangeVersion = prop => e => {
        switch (prop) {
            case 'decrease':
                {
                    setContentData(prev => {
                        if (parseFloat(prev.version) - 0.1 === 0) return prev;
                        return {
                            ...contentData,
                            version: (parseFloat(prev.version) - 0.1).toFixed(1),
                        };
                    });
                }
                break;
            case 'increase':
                setContentData(prev => {
                    return {
                        ...contentData,
                        version: (parseFloat(prev.version) + 0.1).toFixed(1),
                    };
                });
                break;
            default:
                return null;
        }
    };

    const handleChangeThumbnail = async event => {
        setThumbnailSrc(URL.createObjectURL(event.target.files[0]));
        setContentData({
            ...contentData,
            thumbnail_file: await getBase64Async(event.target.files[0]),
        });
    };

    const handleThumbnailDelete = () => {
        setThumbnailSrc('');
        setContentData({
            ...contentData,
            thumbnail_file: null,
        });
    };

    const renderFileInfo = (
        <>
            <label className="Body2">File</label>

            <div className="BoxStyle FileInfo">
                <div className="FileIcon">
                    <ContentIcon type={contentData.type} size={18} />
                </div>

                <span className="FileName Body1">{fileName}</span>
                <span className="Inter">{numberFormatter(contentData.size, 2)}</span>
                <div className="RemoveFileButton" onClick={resetModal}>
                    <CrossSmall2 />
                </div>
            </div>
        </>
    );

    const renderFileSelectBox = (
        <>
            <BaseSelectBox
                title="Type"
                item={contentType}
                onChange={handleChangeContentType}
                color={'#4C4C4C'}
            />

            <label
                htmlFor="contained-button-file"
                // style={selectFileDisabled ? { backgroundColor: 'gray' } : null}
            >
                <input
                    accept={getAcceptedFileTypes()}
                    style={{ display: 'none' }}
                    id="contained-button-file"
                    multiple
                    disabled={fileSelectDisabled}
                    type="file"
                    onChange={handleChangeFile('blob')}
                />
                <Button style={selectFileButtonStyle} variant="outlined" component="span">
                    <Plus size={16} color={'#3E7BFA'} />
                    <span className="ButtonText3">Select File</span>
                </Button>
            </label>
        </>
    );

    const renderVideoOptions = (
        <div className="VideoOptions">
            <button
                className="DropdownButtonText CapturingButton"
                onClick={() => {
                    if (contentData.blob) setIsAutoCut(!isAutoCut);
                }}
            >
                <ContentCutIcon />
                Use Auto Chapter Capturing
            </button>
            <hr />
            <div className="AddInformationFileLayout">
                <label className="DropdownButtonText AddInformationButton" for="input-file">
                    <UploadFileIcon />
                    Add Information File
                </label>
                <input
                    type="file"
                    id="input-file"
                    style={{ display: 'none' }}
                    accept={'.txt, .json'}
                    // onChange={handlePasrseJsonFile}
                />
            </div>
        </div>
    );

    const renderTitleInput = (
        <>
            <label className="Body2" htmlFor="title">
                Title
            </label>
            <input
                type="text"
                id="title"
                name="title"
                className="BoxStyle TextInput"
                value={contentData.title}
                onChange={handleChangeInput('title')}
            />
        </>
    );

    const renderDescriptionInput = (
        <>
            <label className="Body2" htmlFor="description">
                Description(Optional)
            </label>
            <TextareaAutosize
                className="BoxStyle TextInput"
                style={descriptionTextareaStyle}
                id="description"
                name="description"
                minRows={1}
                onChange={handleChangeInput('description')}
                value={contentData.description}
            />
        </>
    );

    const renderPrivacyLevel = (
        <>
            <label className="Body2" htmlFor="privacy_level">
                Privacy Level
            </label>
            {privacy_level && (
                <>
                    <BaseSelectBox
                        title={'Privacy Level'}
                        optionType={'privacy_level'}
                        item={privacyLevelItemList}
                        onChange={handleChangePrivacyLevel}
                    />
                    {contentData.privacy_level_description ? (
                        <span className="Caption1 PrivacyLevelDescription">
                            {contentData.privacy_level_description}
                        </span>
                    ) : null}
                </>
            )}
        </>
    );

    const renderVersionInputBox = (
        <>
            <label className="Body2" htmlFor="privacy_level">
                Version
            </label>
            <div className="BoxStyle VersionBox">
                <div className="VersionChevron" onClick={handleChangeVersion('decrease')}>
                    <ChevronLeftSmall size={16} />
                </div>
                <span className="InputText">{contentData.version}</span>
                <div className="VersionChevron" onClick={handleChangeVersion('increase')}>
                    <ChevronRightSmall size={16} />
                </div>
            </div>
        </>
    );

    const renderThumbnailBox = (
        <>
            <label className="Body2" htmlFor="thumbnail">
                Thumbnail(Optional)
            </label>
            <div className="ThumbnailBox">
                {thumbnailSrc ? (
                    <img alt="resource-thumbnail" src={thumbnailSrc} />
                ) : (
                    <div className="NoThumbnail">
                        <Image2 size={32} />
                    </div>
                )}
                <span className="ThumbnailButton BoxStyle">
                    <label htmlFor="icon-button-file">
                        <input
                            accept={'.png, .jpg'}
                            id="icon-button-file"
                            type="file"
                            onChange={handleChangeThumbnail}
                            style={{ display: 'none' }}
                        />

                        <Camera />
                    </label>
                </span>
                <div className="DeleteThumbnailButton" onClick={handleThumbnailDelete}>
                    <CrossSmall />
                </div>
            </div>
        </>
    );

    const renderModalContent = (
        <div className="UploadContentModal">
            {fileName ? (
                <div className="InfoBox">{renderFileInfo}</div>
            ) : (
                <div className="SelectFileBox"> {renderFileSelectBox}</div>
            )}
            {contentData?.type === 'video' ? renderVideoOptions : null}
            <div className="InfoBox">{renderTitleInput}</div>
            <div className="InfoBox">{renderDescriptionInput}</div>
            <div className="InfoBox">{renderPrivacyLevel}</div>
            <div className="InfoBox">{renderVersionInputBox}</div>
            <div className="InfoBox"> {renderThumbnailBox}</div>
        </div>
    );

    return (
        <>
            <BaseFrameModal
                title="Upload Content"
                confirmButtonText={'Upload'}
                contents={renderModalContent}
                isOpen={isOpen}
                isClose={true}
                onClick={handleClose}
                // onConfirm={handleCreateBundleContent}
                width={'43.25rem'}
                action={null}
                // isDisabled={ableToUpload}
            />
            <AutoChapterCapturingModal
                isOpen={isAutoCut}
                onClose={() => setIsAutoCut(false)}
                file={contentData.blob}
            />
        </>
    );
};

export default ContentUploadModal;
