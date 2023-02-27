import React from 'react';

import BaseFrameModal from './ModalFrame';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import { Button, Checkbox, FormControlLabel, TextareaAutosize } from '@mui/material';
import Plus from '../../Common/Icon/Plus';
import CrossSmall2 from '../../Common/Icon/CrossSmall2';
import * as commonTypes from '../type';
import { useSelector } from 'react-redux';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import Camera from '../../Common/Icon/Camera';
import Image2 from '../../Common/Icon/Image2';
import { getBase64Async } from '../../../utils/getBase64Async';
import ContentIcon from '../../Common/ETC/ContentIcon';
import numberFormatter from '../../../utils/numberFormatter';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AutoChapterCapturingModal from './AutoChapterCapturingModal';
import { Document, Page, pdfjs } from 'react-pdf';
import moment from 'moment';
import FilledCrossCircle from '../../Common/Icon/FilledCrossCircle';
import { TreeView } from '@mui/lab';
import { ChevronRight, ExpandMore } from '@mui/icons-material';

import CustomTreeItem from '../../Common/ETC/CustomTreeItem';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const CHILD_NODE_IS_INDETERMINATE = true;
const CHILD_OF_TARGET_NODE = true;

const ContentUploadModal = props => {
    const { isOpen, onClose, onUploadContent, onNotificationOpen } = props;

    const groupsTreeData = useSelector(state => state.groups.tree_data);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const companyPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'COMPANY'),
    );
    const groupPrivacyLevel = useSelector(state =>
        state.privacy_level.privacy_level.find(item => item.level === 'GROUP'),
    );

    const [checked, setChecked] = React.useState([]);
    const [indeterminateCheckBox, setIndeterminateCheckBox] = React.useState({});
    const [expanded, setExpanded] = React.useState([]);

    const [contentType, setContentType] = React.useState(null);
    const [fileSelectDisabled, setFileSelectDisabled] = React.useState(true);
    const [privacyLevelItemList, setPrivacyLevelItemList] = React.useState([]);
    const [thumbnailSrc, setThumbnailSrc] = React.useState('');
    const [pdfThumbnail, setPdfThumbnail] = React.useState('');
    const [fileName, setFileName] = React.useState('');
    const [isUploadDisabled, setIsUploadDisabled] = React.useState(true);
    const [isAutoCut, setIsAutoCut] = React.useState(false);
    const [isRenderGroupTree, setIsRenderGroupTree] = React.useState(false);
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
        backgroundColor: fileSelectDisabled ? '#E6E6E6' : 'unset',
        color: fileSelectDisabled ? '#7F7F7F' : ' #4c4c4c',
    };

    const descriptionTextareaStyle = { resize: 'none' };

    const handleCheckboxState = node => {
        setExpanded(prevExpanded => [...prevExpanded, node.key]);
        setChecked(prevChecked => {
            return { ...prevChecked, [node.key]: false };
        });
        if (node.children.length !== 0) {
            node.children.forEach(childNode => {
                handleCheckboxState(childNode);
            });
        }
    };

    React.useEffect(() => {
        if (isOpen) {
            initModal();
        }
    }, [isOpen]);

    React.useEffect(() => {
        const { privacy_level, title, size, type } = contentData;
        if (privacy_level && title && size && type) {
            setIsUploadDisabled(false);
        } else {
            setIsUploadDisabled(true);
        }
    }, [contentData]);

    React.useEffect(() => {
        if (contentData.type !== '') {
            setFileSelectDisabled(false);
            resetFileData();
        }

        if (!contentData.type) {
            setFileSelectDisabled(true);
        }
    }, [contentData.type]);

    React.useEffect(() => {
        if (contentData.privacy_level === groupPrivacyLevel.id) {
            if (groupsTreeData[0]) {
                handleCheckboxState(groupsTreeData[0]);
            }
            return setIsRenderGroupTree(true);
        }
        resetGroupTree();
        setIsRenderGroupTree(false);
    }, [contentData.privacy_level]);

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
            privacy_level: 'b51529fa-4f5c-4e3f-96a7-347c3bdff769',
            privacy_level_description: companyPrivacyLevel?.description,
        });
    };

    const resetModal = () => {
        setContentData({
            company_id: '',
            description: '',
            privacy_level: '',
            privacy_level_description: '',
            type: '',
            privacy_level: companyPrivacyLevel?.id,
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
        // dispatch(resetPrivacyLevel);
    };

    const resetGroupTree = () => {
        setChecked({});
        setIndeterminateCheckBox({});
    };

    const resetFileData = () => {
        setContentData({
            ...contentData,
            name: '',
            size: '',
            thumbnail_file: '',
            blob: '',
            chapter: null,
        });
        setFileName('');
        setThumbnailSrc('');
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

    const getFileTypeText = () => {
        switch (contentData.type) {
            case 'model':
                return '3D';
            case 'video':
                return 'VIDEO';
            case 'image':
                return 'IMG';
            case 'pdf':
                return 'PDF';
            default:
                return 'ZIP';
        }
    };

    const fetchPdfPage = pdfUrl => {
        return (
            <div sx={{ visibility: 'hidden' }}>
                <Document file={`${pdfUrl}`} width={150} height={200} loading="">
                    <Page
                        key={`page_1`}
                        pageNumber={1}
                        width={150}
                        height={200}
                        className={'hidePdf'}
                    />
                </Document>
            </div>
        );
    };

    const uploadPDF = async () => {
        // extract img file from pdf canvas

        const pdfCanvas = document.querySelector('.react-pdf__Page__canvas');
        const thumbnailDataURL = pdfCanvas.toDataURL('image/png');
        const thumbnailUrl = await fetch(thumbnailDataURL);
        const thumbnailBlob = await thumbnailUrl.blob();
        onUploadContent({ ...contentData, thumbnail_file: thumbnailBlob });
    };

    const importFileAndPreview = (file, revoke) => {
        return new Promise((resolve, reject) => {
            window.URL = window.URL || window.webkitURL;
            let preview = window.URL.createObjectURL(file);
            // remove reference
            if (revoke) {
                window.URL.revokeObjectURL(preview);
            }
            setTimeout(() => {
                resolve(preview);
            }, 100);
        });
    };

    const getVideoThumbnail = (file, videoTimeInSeconds) => {
        return new Promise((resolve, reject) => {
            if (file.type.match('video')) {
                importFileAndPreview(file).then(urlOfFIle => {
                    let video = document.createElement('video');
                    video.addEventListener('loadeddata', function () {
                        video.currentTime = videoTimeInSeconds;
                        video.play();
                        const SETTIMEOUT_NAME = setTimeout(() => {
                            video.pause();
                            snapImage();
                            clearTimeout(SETTIMEOUT_NAME);
                        }, 1000);
                    });
                    const snapImage = function () {
                        let canvas = document.createElement('canvas');
                        canvas.width = video.videoWidth;
                        canvas.height = video.videoHeight;
                        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
                        let image = canvas.toDataURL();
                        URL.revokeObjectURL(urlOfFIle);
                        resolve(image);
                    };
                    video.preload = 'metadata';
                    video.src = urlOfFIle;
                    video.muted = true;
                    video.playsInline = true;
                    video.currentTime = videoTimeInSeconds;
                    video.play();
                });
            } else {
                reject('file not valid');
            }
        });
    };

    const handleParseJsonFile = async event => {
        try {
            if (!contentData.blob) {
                onNotificationOpen({
                    message: 'There is no video file.',
                    type: 'error',
                });
                return;
            }

            if (
                !event.target.files[0].type.includes('json') &&
                !event.target.files[0].type.includes('text')
            ) {
                onNotificationOpen({
                    message: 'The file format is invalid.',
                    type: 'error',
                });
                return;
            }

            let data = await event.target.files[0].text();
            const chapters = JSON.parse(data).chapters;
            if (chapters) {
                for (let i = 0; i < chapters.length; i++) {
                    if (
                        !chapters[i].timestamp ||
                        !moment(chapters[i].timestamp, 'HH:mm:ss', true).isValid()
                    ) {
                        onNotificationOpen({
                            message: 'There is no timestamp value',
                            type: 'error',
                        });
                        return;
                    }

                    if (
                        chapters[i].info &&
                        chapters[i].info.keywords &&
                        chapters[i].info.keywords.length > 0
                    ) {
                        chapters[i].info.keywords.map(item => {
                            if (typeof item !== 'string') {
                                onNotificationOpen({
                                    message: 'Keyword is not a string',
                                    type: 'error',
                                });
                                return;
                            }
                        });
                    }

                    let a = chapters[i].timestamp.split(':');
                    let seconds = +a[0] * 60 * 60 + +a[1] * 60 + +a[2];

                    await getVideoThumbnail(contentData.blob, seconds).then(data => {
                        chapters[i].thumbnail_file = data;
                    });

                    // setInformationProgress(((i + 1) / chapters.length) * 100);
                }
            }

            setContentData({
                ...contentData,
                chapters: chapters,
            });
            onNotificationOpen({
                message: 'Information File has been added successfully',
                type: 'success',
            });
        } catch (e) {
            onNotificationOpen({
                message: 'Information File could not be added',
                type: 'error',
            });
        }
    };

    const handleUpload = () => {
        if (contentData.type === 'pdf') return uploadPDF();

        onUploadContent(contentData);
    };

    const handleClose = () => {
        resetModal();

        onClose();
    };

    const handleChangeInput = prop => async event => {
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

    const handleTreeItemToggle = (event, nodeIds) => {
        setExpanded(nodeIds);
    };

    /// Tree menu related functions ///
    const parentToChildWLogic = (event, nodeData, targetNodeId, isChildOfTarget) => {
        if (nodeData.key === targetNodeId || isChildOfTarget) {
            setChecked(prevChecked => {
                return { ...prevChecked, [nodeData.key]: event.target.checked };
            });

            setIndeterminateCheckBox(prev => {
                return { ...prev, [nodeData.key]: false };
            });

            // to check all the children
            nodeData.children.forEach(childNode => {
                parentToChildWLogic(event, childNode, null, CHILD_OF_TARGET_NODE);
            });
        }

        if (nodeData.key !== targetNodeId) {
            nodeData.children.forEach(childNode => {
                parentToChildWLogic(event, childNode, targetNodeId);
            });
        }
    };

    const childToParentCheckBoxLogic = parentId => {
        if (!parentId) return;
        // 모든 children checkbox에 따른 parent checkbox의 변화
        const childrenNodes = document.querySelectorAll(`.parent-id-${parentId} input`);
        const childrenNodesArray = [...childrenNodes];
        const parentNode = document.querySelector(`[data-nodeId=${parentId}]`);

        if (childrenNodesArray.every(node => node.checked === true)) {
            setChecked(prev => {
                return { ...prev, [parentId]: true };
            });
            parentNode.childNodes[0].checked = true;

            childToParentCheckBoxLogic(parentNode.dataset.parent);
        }
        if (childrenNodesArray.every(node => node.checked === false)) {
            setChecked(prev => {
                return { ...prev, [parentId]: false };
            });
            parentNode.childNodes[0].checked = false;
            childToParentCheckBoxLogic(parentNode.dataset.parent);
        }
    };

    const checkIndeterminateCheckBox = (parentId, isChildIndeterminate) => {
        if (!parentId) return;

        const childrenNodes = document.querySelectorAll(`.parent-id-${parentId} input`);
        const parentNode = document.querySelector(`[data-nodeId=${parentId}]`);
        const childrenNodesArray = [...childrenNodes];
        const childrenNodesCheckStatus = childrenNodesArray.map(childNode => {
            return childNode.checked;
        });

        if (new Set(childrenNodesCheckStatus).size == 2) {
            setIndeterminateCheckBox(prev => {
                return { ...prev, [parentId]: true };
            });
            checkIndeterminateCheckBox(parentNode.dataset.parent, CHILD_NODE_IS_INDETERMINATE);
        } else if (isChildIndeterminate) {
            setIndeterminateCheckBox(prev => {
                return { ...prev, [parentId]: true };
            });
            checkIndeterminateCheckBox(parentNode.dataset.parent, true);
        } else {
            setIndeterminateCheckBox(prev => {
                return { ...prev, [parentId]: false };
            });
            checkIndeterminateCheckBox(parentNode.dataset.parent);
        }
    };

    const handleTreeChange = (node, parentId) => e => {
        setChecked(prev => {
            return { ...prev, [node.key]: e.target.checked };
        });
        childToParentCheckBoxLogic(parentId);
        parentToChildWLogic(e, node, e.target.id);
        checkIndeterminateCheckBox(parentId);
    };
    /// End Tree menu related functions ///

    //// Rendering ////
    const renderFileInfo = (
        <>
            <label className="Body2">File</label>
            <div className="FileType BoxStyle">
                <span className="ButtonText4">{getFileTypeText()}</span>
            </div>
            <div className="BoxStyle FileInfo">
                <div className="FileIcon">
                    <ContentIcon type={contentData.type} size={18} />
                </div>

                <span className="FileName Body1">{fileName}</span>
                <span className="Inter">{numberFormatter(contentData.size, 2)}</span>
                <div className="RemoveFileButton" onClick={resetFileData}>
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
                value={contentData.type}
                arrowColor={'#9E9EA7'}
                arrowClickcolor={'#FFFFFF'}
            />

            <label htmlFor="contained-button-file">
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
                className="ButtonText4 CapturingButton"
                onClick={() => {
                    if (contentData.blob) setIsAutoCut(!isAutoCut);
                }}
            >
                <ContentCutIcon />
                Use Auto Cut
            </button>
            <hr className="VideoOptionsDivider" />
            <div className="AddInformationFileLayout">
                <label className="ButtonText4 AddInformationButton" for="input-file">
                    <UploadFileIcon />
                    Add Information File
                </label>
                <input
                    type="file"
                    id="input-file"
                    style={{ display: 'none' }}
                    accept={'.txt, .json'}
                    onChange={handleParseJsonFile}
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
                maxLength={150}
                id="description"
                name="description"
                minRows={1}
                onChange={handleChangeInput('description')}
                value={contentData.description}
            />
            <span className="Caption1 WordCount">{`${contentData.description.length}/150`}</span>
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
                        value={contentData.privacy_level}
                        onChange={handleChangePrivacyLevel}
                        arrowColor={'#9E9EA7'}
                        arrowClickcolor={'#FFFFFF'}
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

    const renderTree = (nodes, parentId) => {
        return (
            <CustomTreeItem
                key={nodes.key}
                nodeId={nodes.key}
                label={
                    <FormControlLabel
                        label={<span className="InputText">{nodes.title}</span>}
                        sx={{ height: '22px' }}
                        control={
                            <Checkbox
                                size="small"
                                id={`${nodes.key}`}
                                checked={checked[nodes.key]}
                                data-parent={parentId}
                                data-nodeId={nodes.key}
                                indeterminate={indeterminateCheckBox[nodes.key]}
                                className={parentId ? `parent-id-${parentId}` : null}
                                onChange={handleTreeChange(nodes, parentId)}
                            />
                        }
                    />
                }
            >
                {nodes.children.length !== 0
                    ? nodes.children.map(child => renderTree(child, nodes.key))
                    : null}
            </CustomTreeItem>
        );
    };

    const renderGroupTree = (
        <>
            <div className="BoxStyle GroupTreeBox">
                <div>
                    <TreeView
                        expanded={expanded}
                        defaultCollapseIcon={<ExpandMore />}
                        defaultExpandIcon={<ChevronRight />}
                        onNodeToggle={handleTreeItemToggle}
                    // sx={{ overflowY: 'auto' }}
                    >
                        {isRenderGroupTree ? renderTree(groupsTreeData[0]) : null}
                    </TreeView>
                </div>
            </div>
            <span className="Caption1 GroupPrivacyText">
                Anyone in this group can find and view
            </span>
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
                    <FilledCrossCircle />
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
            {isRenderGroupTree ? renderGroupTree : null}
            <div className="InfoBox">{renderVersionInputBox}</div>
            {contentData.type === 'model' || contentData.type === 'video' ? (
                <div className="InfoBox"> {renderThumbnailBox}</div>
            ) : null}
            {contentData.type === 'pdf' ? fetchPdfPage(pdfThumbnail) : null}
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
                isDisabled={isUploadDisabled}
                onClick={handleClose}
                onConfirm={handleUpload}
                width={'43.25rem'}
                height={'53.125rem'}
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
