import React from 'react';
import Resizer from 'react-image-file-resizer';
import BaseFrameModal from './ModalFrame';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import { Button, Checkbox, FormControlLabel, TextareaAutosize } from '@mui/material';
import Plus from '../../Common/Icon/Plus';
import CrossSmall from '../../Common/Icon/CrossSmall';
import * as commonTypes from '../type';
import { useSelector } from 'react-redux';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import ChevronDownSmall from '../../Common/Icon/ChevronDownSmall';
import ChevronBoldRight from '../../Common/Icon/ChevronBoldRight';
import Camera from '../../Common/Icon/Camera';
import TreeCheck from '../../Common/Icon/TreeCheck';
import TreeHalfCheck from '../../Common/Icon/TreeHalfCheck';
import TreeUnCheck from '../../Common/Icon/TreeUncheck';
import { convertResizeThumbnail } from '../../../utils/convertResizeThumbnail';
import ContentIcon from '../../Common/ETC/ContentIcon';
import numberFormatter from '../../../utils/numberFormatter';
import ContentCut from '../../Common/Icon/ContentCut';
import UploadFileIcon from '../../Common/Icon/UploadFileIcon';
import AutoChapterCapturingModal from './AutoChapterCapturingModal';
import moment from 'moment';
import FilledCrossCircle from '../../Common/Icon/FilledCrossCircle';
import { TreeView } from '@mui/lab';

import CustomTreeItem from '../../Common/ETC/CustomTreeItem';

const CHILD_NODE_IS_INDETERMINATE = true;
const CHILD_OF_TARGET_NODE = true;
const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;
const isCustom = true;

const ContentUploadModal = props => {
    const { isOpen, onClose, onUploadContent, privacyLevelItemList, setNotificationStatus } = props;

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
    const privatePrivacyLevel = useSelector(state => 
        state.privacy_level.privacy_level.find(item => item.level === 'PRIVATE'),
    );

    const [checked, setChecked] = React.useState([]);
    const [indeterminateCheckBox, setIndeterminateCheckBox] = React.useState({});
    const [expanded, setExpanded] = React.useState([]);

    const [contentType, setContentType] = React.useState(null);
    const [fileSelectDisabled, setFileSelectDisabled] = React.useState(true);
    const [inputDisabled, setInputDisabled] = React.useState(true);
    const [thumbnailSrc, setThumbnailSrc] = React.useState('');
    const [defaultThumbnailSrc, setDefaultThumbnailSrc] = React.useState('');
    const pdfDoc = React.useRef();
    const [fileName, setFileName] = React.useState('');
    const [infoFile, setInfoFile] = React.useState({
        name: '',
        size: '',
    });
    const [infoFileProgress, setInfoFileProgress] = React.useState(0);
    const [isUploadDisabled, setIsUploadDisabled] = React.useState(true);
    const [isAutoCut, setIsAutoCut] = React.useState(false);
    const [isJsonValid, setIsJsonValid] = React.useState(true);
    const [isValidConfirmOpen, setIsValidConfirmOpen] = React.useState(false);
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
        chapters: null,
    });
    const thumbnailRef = React.useRef(null);
    const [isThumbnailValid, setIsThumbnailValid] = React.useState(true);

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
        const { privacy_level, title, size, type, blob } = contentData;
        if (privacy_level && title && size && type) {
            setIsUploadDisabled(false);
        } else {
            setIsUploadDisabled(true);
        }

        if (blob) {
            setInputDisabled(false);
        } else {
            setInputDisabled(true);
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
        setContentType(
            commonTypes.CONTENT_TYPE.filter(
                element => element.type !== 'bundle' && element.type !== 'quick_capture',
            ),
        );

        setContentData({
            ...contentData,
            company_id: currentUserCompanyID,
            updator_id: currentUserID,
            privacy_level: isCustom ? privatePrivacyLevel?.id : companyPrivacyLevel?.id,
            privacy_level_description: isCustom ? privatePrivacyLevel?.description : companyPrivacyLevel?.description,
            chapters: null,
        });

        setIsJsonValid(true);
        setInfoFile({ name: '', size: '' });
        setInfoFileProgress(0);
    };

    const initData = () => {
        setFileName('');
        setThumbnailSrc('');
        setDefaultThumbnailSrc('');
        setIsThumbnailValid(true);
        setInfoFile({ name: '', size: '' });
        setInfoFileProgress(0);
    };

    const resetModal = () => {
        setContentData({
            company_id: '',
            description: '',
            type: '',
            privacy_level: isCustom ? privatePrivacyLevel?.id : companyPrivacyLevel?.id,
            privacy_level_description: isCustom ? privatePrivacyLevel?.description : companyPrivacyLevel?.description,
            name: '',
            size: '',
            thumbnail_file: '',
            title: '',
            blob: '',
            updator_id: '',
            version: 0.1,
            chapters: null,
        });

        initData();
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
            chapters: null,
            title: '',
        });
        initData();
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
                return 'Video';
            case 'image':
                return 'Image';
            case 'pdf':
                return 'PDF';
            default:
                return 'Zip';
        }
    };

    const getRatio = (width, height, viewWidth, viewHeight) => {
        let ratio = 1;

        let widthRatio = viewWidth / width;
        if (height * ratio > viewHeight) {
            widthRatio = viewHeight / height;
        }

        let heightRatio = viewHeight / height;
        if (width * ratio > viewWidth) {
            heightRatio = viewWidth / width;
        }

        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

        return ratio;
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

    const getVideoThumbnail = (file, videoTimeInSeconds, width, height) => {
        var mimeCodec = 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"';
        return new Promise((resolve, reject) => {
            if (file.type.match('video')) {
                importFileAndPreview(file).then(urlOfFIle => {
                    let video = document.createElement('video');
                    video.addEventListener('loadeddata', function () {
                        if ('MediaSource' in window && MediaSource.isTypeSupported(mimeCodec) && video.videoWidth && video.videoHeight) {
                            video.currentTime = videoTimeInSeconds;
                            video.play();
                            const SETTIMEOUT_NAME = setTimeout(() => {
                                video.pause();
                                snapImage();
                                clearTimeout(SETTIMEOUT_NAME);
                            }, 1000);
                        } else {
                            reject('file not valid');
                        }
                        
                    });
                    const snapImage = async () => {
                        let canvas = document.createElement('canvas');
                        canvas.width = video.videoWidth;
                        canvas.height = video.videoHeight;
                        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
                        let image = canvas.toDataURL();
                        URL.revokeObjectURL(urlOfFIle);

                        if (width && height) {
                            const tmp = await fetch(image);
                            const file = await tmp.blob();
                            Resizer.imageFileResizer(
                                file,
                                width,
                                height,
                                'PNG',
                                100,
                                0,
                                uri => resolve(uri),
                                'base64',
                            );
                        } else {
                            resolve(image);
                        }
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

    const InfoFileUploadFail = () => {
        setInfoFile({ name: '', size: '' });
        setInfoFileProgress(0);
        setIsUploadDisabled(false);
    };

    const handleParseJsonFile = async event => {
        setIsUploadDisabled(true);
        try {
            if (!contentData.blob) {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'There is no video file.',
                });
                event.target.value = '';
                InfoFileUploadFail();
                return;
            }

            if (
                !event.target.files[0].type.includes('json') &&
                !event.target.files[0].type.includes('text/plain')
            ) {
                setNotificationStatus({ open: true, success: false, text: 'Error!' });
                event.target.value = '';
                InfoFileUploadFail();
                return;
            }

            let data = await event.target.files[0].text();
            const chapters = JSON.parse(data).chapters;
            let tmp = event.target.files[0];
            setInfoFile({ name: tmp.name.normalize('NFC'), size: tmp.size });
            if (chapters) {
                setIsJsonValid(true);
                for (let i = 0; i < chapters.length; i++) {
                    if (
                        !chapters[i].timestamp ||
                        !moment(chapters[i].timestamp, 'HH:mm:ss', true).isValid()
                    ) {
                        setNotificationStatus({
                            open: true,
                            success: false,
                            text: 'There is no timestamp value',
                        });
                        event.target.value = '';
                        InfoFileUploadFail();
                        return;
                    }

                    if (
                        chapters[i].info &&
                        chapters[i].info.keywords &&
                        chapters[i].info.keywords.length > 0
                    ) {
                        for (let item of chapters[i].info.keywords) {
                            if (typeof item !== 'string') {
                                setNotificationStatus({
                                    open: true,
                                    success: false,
                                    text: 'Keyword is not a string',
                                });
                                event.target.value = '';
                                InfoFileUploadFail();
                                return;
                            }
                        }
                    }

                    let a = chapters[i].timestamp.split(':');
                    let seconds = +a[0] * 60 * 60 + +a[1] * 60 + +a[2];

                    await getVideoThumbnail(contentData.blob, seconds).then(data => {
                        chapters[i].thumbnail_file = data;
                    });
                    setInfoFileProgress(((i + 1) / chapters.length) * 100);
                }
                setTimeout(() => {
                    setContentData({
                        ...contentData,
                        chapters: chapters,
                    });
                    setNotificationStatus({ open: true, success: true, text: 'Uploaded' });
                    setIsUploadDisabled(false);
                }, 300);
            } else {
                setIsJsonValid(false);
                setNotificationStatus({ open: true, success: false, text: 'Error!' });
                setIsUploadDisabled(false);
            }
        } catch (e) {
            setNotificationStatus({ open: true, success: false, text: 'Failed' });
            InfoFileUploadFail();
        }
    };

    const handleRemoveInfoFile = () => {
        setInfoFile({ name: '', size: '' });
        setIsJsonValid(true);
        setContentData({ ...contentData, chapters: null });
        setInfoFileProgress(0);
        setIsUploadDisabled(false);
    };

    const uploadImg = async () => {
        await convertResizeThumbnail(contentData.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
            async data => {
                onUploadContent({ ...contentData, thumbnail_file: data.file });
            },
        );
    };

    const getPdfHandler = () => {
        return window['pdfjs-dist/build/pdf'];
    };

    const fetchPDFThumbnail = async sourceFile => {
        // extract img file from pdf canvas
        await pdfDoc.current.getPage(1).then(async function (pageObject) {
            var originViewport = pageObject.getViewport({ scale: 1 });
            const ratio = getRatio(
                originViewport.width,
                originViewport.height,
                THUMBNAIL_WIDTH,
                THUMBNAIL_HEIGHT,
            );

            var convertViewport = pageObject.getViewport({ scale: ratio });

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = convertViewport.width;
            canvas.height = convertViewport.height;
            var renderContext = {
                canvasContext: ctx,
                viewport: convertViewport,
            };
            var renderTask = pageObject.render(renderContext);
            await renderTask.promise.then(async () => {
                const thumbnailDataURL = canvas.toDataURL('image/png');
                const thumbnailUrl = await fetch(thumbnailDataURL);
                const thumbnailBlob = await thumbnailUrl.blob();
                setThumbnailSrc(thumbnailDataURL);
                setDefaultThumbnailSrc(thumbnailDataURL);
                setContentData({
                    ...contentData,
                    thumbnail_file: thumbnailBlob,
                    title: sourceFile.name.normalize('NFC'),
                    size: sourceFile.size, //MB
                    blob: sourceFile,
                });
            });
        });
    };

    const handleUpload = () => {
        if (contentData.type === 'image') return uploadImg();
        if (isJsonValid === false) {
            setIsValidConfirmOpen(true);
            return;
        }
        onUploadContent(contentData);
    };

    const handleClose = () => {
        resetModal();

        onClose();
    };

    const handleChangeInput = prop => async event => {
        let val = event.target.value;
        if (prop === 'description') {
            if (val.length > 150) {
                val = val.slice(0, 150);
            }
        }
        setContentData({
            ...contentData,
            [prop]: val,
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
        const title = sourceFile.name.normalize('NFC');

        if (sourceFile.type === 'application/pdf') {
            const pdfUrl = URL.createObjectURL(sourceFile);
            const pdfjsLib = getPdfHandler();
            const loadingTask = pdfjsLib.getDocument(pdfUrl);
            await loadingTask.promise.then(async pdf => {
                pdfDoc.current = pdf;
            });
            fetchPDFThumbnail(sourceFile);
        } else if (sourceFile.type.includes('video')) {
            await getVideoThumbnail(sourceFile, 2, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
                async data => {
                    setThumbnailSrc(data);
                    setDefaultThumbnailSrc(data);
                    const tmpUrl = await fetch(data);
                    const file = await tmpUrl.blob();
                    setContentData({
                        ...contentData,
                        thumbnail_file: file,
                        title: title,
                        size: sourceFile.size, //MB
                        blob: sourceFile,
                    });
                },
            ).catch((e) => {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'This file is not vaild',
                });
                event.target.value = '';
                resetFileData();
                return;
            });
            if (event.target.value === '') return;
        } else {
            setContentData({
                ...contentData,
                title: title,
                size: sourceFile.size, //MB
                blob: sourceFile,
            });
        }
        setFileName(title);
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
        await convertResizeThumbnail(event.target.files[0], THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
            async data => {
                setThumbnailSrc(data.url);
                setContentData({ ...contentData, thumbnail_file: data.file });
            },
        );
        event.target.value = '';
    };

    const handleThumbnailDelete = async () => {
        if (defaultThumbnailSrc) {
            setThumbnailSrc(defaultThumbnailSrc);
            const tmp = await fetch(defaultThumbnailSrc);
            const file = await tmp.blob();
            setContentData({
                ...contentData,
                thumbnail_file: file,
            });
        } else {
            setThumbnailSrc('');
            setContentData({
                ...contentData,
                thumbnail_file: null,
            });
        }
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
        const parentNode = document.querySelector(`[data-nodeid=${parentId}]`);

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
        const parentNode = document.querySelector(`[data-nodeid=${parentId}]`);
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
    const renderVideoOptions = (
        <div className="VideoOptions">
            <button
                className="ButtonText4 CapturingButton BoxStyle"
                onClick={() => {
                    if (contentData.blob) setIsAutoCut(!isAutoCut);
                }}
            >
                <div className="ButtonText4 CapturingTitle">
                    <ContentCut size={24} color="#000000" />
                    Use Auto Cut
                </div>
                <ChevronBoldRight size={16} color="#000000" />
            </button>
            <hr className="VideoOptionsDivider" />
            {infoFile.name && infoFile.size ? (
                <div className="FileInfo">
                    <div className="FileIcon">
                        <ContentIcon type={'procedure'} size={24} />
                    </div>

                    <span className="FileName ButtonText4">{infoFile.name}</span>
                    {isJsonValid === true ? (
                        !contentData.chapters ? (
                            <span className="Caption1 InfoFileProgress">{infoFileProgress}%</span>
                        ) : (
                            <>
                                <span className="Caption1 FileSize">
                                    {numberFormatter(infoFile.size, 2)}
                                </span>
                                <div className="RemoveFileButton" onClick={handleRemoveInfoFile}>
                                    <CrossSmall size={24} color={'#B2B2B2'} />
                                </div>
                            </>
                        )
                    ) : (
                        <>
                            <span className="Caption1 FileError">invalid file</span>
                            <div className="RemoveFileButton" onClick={handleRemoveInfoFile}>
                                <CrossSmall size={24} color={'#B2B2B2'} />
                            </div>
                        </>
                    )}
                </div>
            ) : (
                <div className="AddInformationFileLayout BoxStyle">
                    <label className="ButtonText4 AddInformationButton" htmlFor="input-file">
                        <UploadFileIcon color={'#000000'} size="24" />
                        Add information file
                    </label>
                    <input
                        type="file"
                        id="input-file"
                        style={{ display: 'none' }}
                        accept={'.txt, .json'}
                        onChange={handleParseJsonFile}
                    />
                </div>
            )}
        </div>
    );

    const renderFileInfo = (
        <>
            <label className="Body2">File</label>
            <div className="FileType">
                <span className="ButtonText4">{getFileTypeText()}</span>
            </div>
            <div className="FileInfo">
                <div className="FileIcon">
                    <ContentIcon type={contentData.type} size={24} />
                </div>

                <span className="FileName Body1">{fileName}</span>
                <span className="Caption1 FileSize">{numberFormatter(contentData.size, 2)}</span>
                <div className="RemoveFileButton" onClick={resetFileData}>
                    <CrossSmall size={24} color={'#B2B2B2'} />
                </div>
            </div>
            {contentData?.type === 'video' ? renderVideoOptions : null}
        </>
    );

    const renderFileSelectBox = (
        <>
            <BaseSelectBox
                title="Type"
                item={contentType}
                onChange={handleChangeContentType}
                value={contentData.type}
            />
            {!fileSelectDisabled ? (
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
                    <Button className="SelectFileButton" variant="outlined" component="span">
                        <Plus size={16} color={'#3E7BFA'} />
                        <span className="ButtonText3">Select File</span>
                    </Button>
                </label>
            ) : null}
        </>
    );

    const renderTitleInput = (
        <>
            <label className="Body2" htmlFor="title">
                Name
            </label>
            <input
                type="text"
                id="title"
                name="title"
                className="TextInput InputText"
                value={contentData.title}
                onChange={handleChangeInput('title')}
                disabled={inputDisabled}
            />
        </>
    );

    const renderDescriptionInput = (
        <>
            <label className="Body2" htmlFor="description">
                Description(Optional)
            </label>
            <TextareaAutosize
                className="TextInput InputText FileDescription"
                maxLength={150}
                id="description"
                name="description"
                minRows={1}
                onChange={handleChangeInput('description')}
                value={contentData.description}
                disabled={inputDisabled}
            />
            <span className="Caption1 WordCount">{`${contentData.description.length} / 150`}</span>
        </>
    );

    const treeClasses = {
        root: 'GroupTreeViewRoot',
        iconContainer: 'GroupTreeViewIcon',
        label: 'GroupTreeViewLabel',
    };

    const renderTree = (nodes, parentId) => {
        return (
            <CustomTreeItem
                key={nodes.key}
                nodeId={nodes.key}
                classes={treeClasses}
                label={
                    <FormControlLabel
                        label={<span className="InputText NodeTitle">{nodes.title}</span>}
                        className="GroupTreeFormLabel"
                        control={
                            <Checkbox
                                size="small"
                                id={`${nodes.key}`}
                                checked={checked[nodes.key]}
                                data-parent={parentId}
                                data-nodeid={nodes.key}
                                indeterminate={indeterminateCheckBox[nodes.key]}
                                className={parentId ? `parent-id-${parentId}` : null}
                                onChange={handleTreeChange(nodes, parentId)}
                                checkedIcon={<TreeCheck size={16} />}
                                icon={<TreeUnCheck size={16} />}
                                indeterminateIcon={<TreeHalfCheck size={16} />}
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
            <div className="GroupTreeBox BoxStyle">
                <TreeView
                    expanded={expanded}
                    defaultCollapseIcon={<ChevronDownSmall size={16} />}
                    defaultExpandIcon={<ChevronRightSmall size={16} />}
                    onNodeToggle={handleTreeItemToggle}
                    className="GroupTreeView"
                >
                    {isRenderGroupTree ? renderTree(groupsTreeData[0]) : null}
                </TreeView>
            </div>
            <span className="Caption1 GroupPrivacyText">
                Anyone in this group can find and view
            </span>
        </>
    );

    const renderPrivacyLevel = (
        <>
            <label className="Body2" htmlFor="privacy_level">
                Privacy Level
            </label>
            {privacy_level && (
                <div className="PrivacyLevelBox">
                    <BaseSelectBox
                        title={'Privacy Level'}
                        optionType={'privacy_level'}
                        item={privacyLevelItemList}
                        value={contentData.privacy_level ? contentData.privacy_level : null}
                        onChange={handleChangePrivacyLevel}
                    />
                    {contentData.privacy_level_description ? (
                        <span className="Caption1 PrivacyLevelDescription">
                            {contentData.privacy_level_description}
                        </span>
                    ) : null}
                </div>
            )}
            {isRenderGroupTree ? renderGroupTree : null}
        </>
    );

    const handleThumbnailUploadClick = () => {
        if (!thumbnailRef.current) return;
        thumbnailRef.current.click();
    };

    const renderThumbnailBox = () => {
        let result = [];
        let thumbnail = '';
        if (thumbnailSrc) {
            thumbnail = thumbnailSrc;
        } else if (defaultThumbnailSrc) {
            thumbnail = defaultThumbnailSrc;
        }

        if (thumbnail && isThumbnailValid === true) {
            result.push(
                <img
                    key={`${contentData.updator_id}_thumbnail`}
                    alt="resource-thumbnail"
                    src={thumbnailSrc}
                    onError={e => {
                        e.onError = null;
                        setIsThumbnailValid(false);
                    }}
                />,
            );
        } else {
            result.push(
                <div
                    key={`${contentData.updator_id}_thumbnailnone`}
                    className="ThumbnailNone"
                ></div>,
            );
        }
        return (
            <>
                <label className="Body2" htmlFor="thumbnail">
                    Thumbnail(Optional)
                </label>
                <div className="ThumbnailBox">
                    <div className="ThumbnailImg">
                        {result}
                        <div className="DeleteThumbnailButton" onClick={handleThumbnailDelete}>
                            <FilledCrossCircle size={16} />
                        </div>
                    </div>
                    <span className="ThumbnailButton" onClick={handleThumbnailUploadClick}>
                        <input
                            ref={thumbnailRef}
                            accept={'.png, .jpg'}
                            type="file"
                            onChange={handleChangeThumbnail}
                            style={{ display: 'none' }}
                        />
                        <Camera />
                    </span>
                </div>
            </>
        );
    };

    const renderVersionInputBox = (
        <>
            <label className="Body2" htmlFor="privacy_level">
                Version
            </label>
            <div className="VersionBox BoxStyle">
                <div className="VersionChevron" onClick={handleChangeVersion('decrease')}>
                    <ChevronLeftSmall size={16} />
                </div>
                <div className="InputText VersionText">{contentData.version}</div>
                <div className="VersionChevron" onClick={handleChangeVersion('increase')}>
                    <ChevronRightSmall size={16} />
                </div>
            </div>
        </>
    );

    const renderModalContent = (
        <div className="UploadContentModal">
            {fileName ? (
                <div className="InfoBox">{renderFileInfo}</div>
            ) : (
                <div className="InfoBox">
                    <label className="Body2">File</label>
                    <div className="SelectFileBox"> {renderFileSelectBox}</div>
                </div>
            )}
            <div className="InfoBox">{renderTitleInput}</div>
            <div className="InfoBox">{renderDescriptionInput}</div>
            <div className="InfoBox">{renderPrivacyLevel}</div>
            <div className="InfoBox">{renderVersionInputBox}</div>
            {contentData.blob && contentData.type && contentData.type !== 'image' ? (
                <div className="InfoBox"> {renderThumbnailBox()}</div>
            ) : null}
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
                height={'50.75rem'}
                action={null}
                // isDisabled={ableToUpload}
            />
            <AutoChapterCapturingModal
                isOpen={isAutoCut}
                onClose={() => setIsAutoCut(false)}
                file={contentData.blob}
            />
            <ConfirmMessage
                isOpen={isValidConfirmOpen}
                onClose={() => setIsValidConfirmOpen(false)}
                title="Notice"
                message="This is not a valid information file. This file will be uploaded as a video file without chapters. Is this Okay?"
                onCancel={() => setIsValidConfirmOpen(false)}
                onConfirm={() => onUploadContent(contentData)}
                confirmButtonText="Upload"
                isBackDrop={true}
            />
        </>
    );
};

export default ContentUploadModal;
