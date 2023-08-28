import React from 'react';
import Resizer from 'react-image-file-resizer';
import BaseFrameModal from './ModalFrame';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import ConfirmMessage from '../../Common/Modal/ConfirmMessageV2';
import { Button, TextareaAutosize } from '@mui/material';
import Plus from '../../Common/Icon/Plus';
import CrossSmall from '../../Common/Icon/CrossSmall';
import * as commonTypes from '../type';
import { useSelector } from 'react-redux';
import ChevronLeftSmall from '../../Common/Icon/ChevronLeftSmall';
import ChevronRightSmall from '../../Common/Icon/ChevronRightSmall';
import ChevronBoldRight from '../../Common/Icon/ChevronBoldRight';
import Camera from '../../Common/Icon/Camera';
import { convertResizeThumbnail } from '../../../utils/convertResizeThumbnail';
import ContentIcon from '../../Common/ETC/ContentIcon';
import { formatDiskSize } from '../../../utils/numberFormatter';
import ContentCut from '../../Common/Icon/ContentCut';
import UploadFileIcon from '../../Common/Icon/UploadFileIcon';
import AutoChapterCapturingModal from './AutoChapterCapturingModal';
import moment from 'moment';
import FilledCrossCircle from '../../Common/Icon/FilledCrossCircle';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import ButtonFrame from './ButtonFrame';

const CHILD_NODE_IS_INDETERMINATE = true;
const CHILD_OF_TARGET_NODE = true;
const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;
const MAX_FILE_SIZE = 1024*1024*1024;   //1G
const isCustom = true;

const ContentUpdateModal = props => {
    const { isOpen, onClose, onConfirm, privacyLevelItemList, setNotificationStatus, title, confirmButtonText, updateID } = props;

    const [groupsTreeData, setGroupsTreeData] = React.useState([]);
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUser = useSelector(state => state.current_user.data);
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
    const [isChapterDisabled, setIsChapterDisabled] = React.useState(false);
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
        chapters: null,
        is_edit_thumbnail: false,
        is_edit_chapters: false,
        is_empty_group: true,
    });
    const thumbnailRef = React.useRef(null);
    const [isThumbnailValid, setIsThumbnailValid] = React.useState(true);
    const [isUpdateInitialize, setIsUpdateInitialize] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState('');
    const [updateValues, setUpdateValues] = React.useState(null);
    const [checkedGroupID, setCheckedGroupID] = React.useState([]);

    React.useEffect(() => {
        if (isOpen && !updateID) {
            initModal();
        }
    }, [isOpen]);

    React.useEffect(async () => {
        if (updateID) {
            const request = await axios.get(`/api/resource?id=${updateID}`, await checkTokenExpire());
            let { is_success, result } = request.data;
            if (is_success) {
            let privacyLevelItem = privacyLevelItemList.find(el => el.name == result.privacy_level.toLowerCase());
            setContentData({
                ...contentData,
                ...result,
                privacy_level : privacyLevelItem.type,
                privacy_level_description : privacyLevelItem.description,
                is_empty_group: result.attributes ? false : true,
            });
            setFileName(result.title);
            setThumbnailSrc(result.thumbnail_url);
            setUpdateValues(result);
            if (currentUser && currentUser.assigned_groups.length > 0) {
                let group = createTreeNodes(currentUser.assigned_groups, null);
                setGroupsTreeData(group);
                // tree에 체크하기 위해, 현재 content 의 그룹들의 key 값을 중복 없이 checkedList 에 모두 추가
                if (result.attributes) {
                    let checkedList = new Set();
                    for (let i = 0; i < result.attributes.length; i++) {
                        let element = result.attributes[i].split('|');
                        let target = group;
                        for (let el of element) {
                            let idx = target.findIndex(g => g.title == el);
                            checkedList.add(target[idx].key);
                            target = target[idx].children;
                        }
                    }
                    setCheckedGroupID([...checkedList]);
                }
                
            }
        }
        }
    }, [updateID])

    React.useEffect(() => {
        const { privacy_level, title, size, type, blob } = contentData;
        if (updateID) {
            if (privacy_level && title && size && type) {
                if (isUpdateInitialize && !isChapterDisabled) {
                    setIsUploadDisabled(false);
                } else {
                    // 최초로 팝업창이 로드되었을 때는 변경사항이 없으므로 update 버튼 disabled 
                    setIsUploadDisabled(true);
                    setIsUpdateInitialize(true);
                }
            }
        } else {
            if (privacy_level && title && size && type) {
                setIsUploadDisabled(false);
            } else {
                setIsUploadDisabled(true);
            }
        }

        if (blob || updateID) {
            setInputDisabled(false);
        } else {
            setInputDisabled(true);
        }
    }, [contentData]);

    React.useEffect(() => {
        if (contentData.type !== '' && !updateID) {
            setFileSelectDisabled(false);
            resetFileData();
        }

        if (!contentData.type) {
            setFileSelectDisabled(true);
        }
    }, [contentData.type]);

    const initModal = async () => {
        setContentType(
            commonTypes.CONTENT_TYPE.filter(
                element => element.type !== 'bundle' && element.type !== 'quick_capture' && element.type !== 'note',
            ),
        );
        
        setContentData({
            ...contentData,
            company_id: currentUserCompanyID,
            updator_id: currentUserID,
            privacy_level: isCustom ? privatePrivacyLevel?.id : companyPrivacyLevel?.id,
            privacy_level_description: isCustom
            ? privatePrivacyLevel?.description
            : companyPrivacyLevel?.description,
            chapters: null,
        });
        
        setIsJsonValid(true);
        setInfoFile({ name: '', size: '' });
        setInfoFileProgress(0);
        if (currentUser && currentUser.assigned_groups.length > 0) {
            let result = createTreeNodes(currentUser.assigned_groups, null);
            setGroupsTreeData(result);
        }
    };

    const createTreeNodes = (data, parent_id) => {
        if (data == null) {
            return;
        }

        let parentGroup = data.filter(element => element.parent_id === parent_id);
        let result = [];
        for (let element of parentGroup) {
            result.push({
                title: element.name,
                key: element.id,
                children: createTreeNodes(data, element.id),
            });
        }
        return result;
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
            privacy_level_description: isCustom
                ? privatePrivacyLevel?.description
                : companyPrivacyLevel?.description,
            name: '',
            size: '',
            thumbnail_file: '',
            title: '',
            blob: '',
            updator_id: '',
            chapters: null,
        });

        initData();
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
            case 'note':
                return 'Note';
            default:
                return 'Zip';
        }
    };

    const handleChangeSelectTreeItem = (groupIds) =>{
        let result = [];
        for(let value of groupIds){
            let data = currentUser.assigned_groups.find(element=>element.id === value);
            if (data) result.push(value);
        }
        setContentData({
            ...contentData,
            groups: result,
            is_empty_group : result.length === 0 ? true : false,
        })
    }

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
                        if (
                            'MediaSource' in window &&
                            MediaSource.isTypeSupported(mimeCodec) &&
                            video.videoWidth &&
                            video.videoHeight
                        ) {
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
        setIsChapterDisabled(false);
        setInputDisabled(false);
    };

    const handleParseJsonFile = async event => {
        try {
            if (!contentData.blob && !updateValues) {
                setErrorMessage('There is no video file.')
                event.target.value = '';
                InfoFileUploadFail();
                return;
            }

            if (
                !event.target.files[0].type.includes('json') &&
                !event.target.files[0].type.includes('text/plain')
            ) {
                setErrorMessage("The file is in the wrong format.")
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
                setErrorMessage('');
                let updateBlob;
                if (updateValues && !contentData.blob) {
                    let file = await fetch(updateValues.url);
                    updateBlob = await file.blob();
                    updateBlob.name = updateValues.title;
                }
                for (let i = 0; i < chapters.length; i++) {
                    if (
                        !chapters[i].timestamp ||
                        !moment(chapters[i].timestamp, 'HH:mm:ss', true).isValid()
                    ) {
                        setErrorMessage('There is no timestamp value')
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
                                setErrorMessage('Keyword is not a string')
                                event.target.value = '';
                                InfoFileUploadFail();
                                return;
                            }
                        }
                    }

                    let a = chapters[i].timestamp.split(':');
                    let seconds = +a[0] * 60 * 60 + +a[1] * 60 + +a[2];
                    if (updateValues && !contentData.blob) {
                        await getVideoThumbnail(updateBlob, seconds).then(data => {
                            chapters[i].thumbnail_file = data;
                        });
                    } else {
                        await getVideoThumbnail(contentData.blob, seconds).then(data => {
                            chapters[i].thumbnail_file = data;
                        });
                    }
                    setInfoFileProgress(((i + 1) / chapters.length) * 100);
                }
                setTimeout(() => {
                    setContentData({
                        ...contentData,
                        chapters: chapters,
                        is_edit_chapters: true,
                    });
                    setNotificationStatus({ open: true, success: true, text: 'Uploaded' });
                    setIsUploadDisabled(false);
                    setIsChapterDisabled(false);
                    setInputDisabled(false);
                    setErrorMessage('');
                    event.target.value = '';
                }, 300);
            } else {
                setIsJsonValid(false);
                setErrorMessage("This is not chapter file.")
                // setNotificationStatus({ open: true, success: false, text: 'Error!' });
                setIsUploadDisabled(false);
                setIsChapterDisabled(false);
                setInputDisabled(false);
                event.target.value = '';
            }
        } catch (e) {
            setErrorMessage('Upload is Failed.')
            InfoFileUploadFail();
        }
    };

    const handleRemoveInfoFile = () => {
        setInfoFile({ name: '', size: '' });
        setIsJsonValid(true);
        setContentData({ ...contentData, chapters: null, is_edit_chapters: true, });
        setInfoFileProgress(0);
        setIsUploadDisabled(false);
        setIsChapterDisabled(false);
        setInputDisabled(false);
        setErrorMessage('');
    };

    const uploadImg = async () => {
        if (updateValues && !contentData.blob) {
            onConfirm(contentData);
        } else {
            await convertResizeThumbnail(contentData.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
                async data => {
                    onConfirm({ ...contentData, thumbnail_file: data.file });
                },
            );
        }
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

    const checkValid = () => {
        let required = ['title', 'privacy_level'];
        for (let el of required) {
            if (!contentData[el]) {
                setErrorMessage(`${el} is required.`);
                return false;
            }
        }
        if (contentData.privacy_level === groupPrivacyLevel.id && ((!contentData.groups || contentData.groups?.length === 0) && contentData.is_empty_group == true)) {
            setErrorMessage('You must select at least one group for this resource');
            return false;
        }
        return true;
    }

    const handleUpload = () => {
        let isValid = checkValid();
        if (!isValid) return;
        if (contentData.type === 'image') return uploadImg();
        if (isJsonValid === false) {
            setIsValidConfirmOpen(true);
            return;
        }
        setIsUploadDisabled(true);
        onConfirm(contentData);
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

        if (sourceFile.size > MAX_FILE_SIZE) {
            setErrorMessage(`File upload limit exceeded. You can upload up to ${formatDiskSize(MAX_FILE_SIZE, 1)}.`);
            event.target.value = ''
            return;
        }

        if (sourceFile.type === 'application/pdf') {
            const pdfUrl = URL.createObjectURL(sourceFile);
            const pdfjsLib = getPdfHandler();
            const loadingTask = pdfjsLib.getDocument(pdfUrl);
            await loadingTask.promise.then(async pdf => {
                pdfDoc.current = pdf;
            });
            fetchPDFThumbnail(sourceFile);
        } else if (sourceFile.type.includes('video')) {
            await getVideoThumbnail(sourceFile, 2, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT)
                .then(async data => {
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
                })
                .catch(e => {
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

    const handleChangeThumbnail = async event => {
        await convertResizeThumbnail(event.target.files[0], THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
            async data => {
                setThumbnailSrc(data.url);
                setContentData({ ...contentData, thumbnail_file: data.file, is_edit_thumbnail: true });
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
                is_edit_thumbnail: true,
            });
        } else {
            setThumbnailSrc('');
            setContentData({
                ...contentData,
                thumbnail_file: null,
                is_edit_thumbnail: true,
            });
        }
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
            {/* <button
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
            </button> */}
            {/* <hr className="VideoOptionsDivider" /> */}
            {infoFile.name && infoFile.size ? (
                <div className="FileInfo">
                    <div className="FileIcon">
                        <ContentIcon type={'procedure'} size={24} />
                    </div>

                    <span className="FileName ButtonText4">{infoFile.name}</span>
                    {isJsonValid === true ? (
                        (!contentData.chapters || contentData.chapters?.length == 0) ? (
                            <span className="Caption1 InfoFileProgress">{infoFileProgress}%</span>
                        ) : (
                            <>
                                <span className="Caption1 FileSize">
                                    {formatDiskSize(infoFile.size, 1)}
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
            ) : null}
        </div>
    );

    const renderChapterButton = () => {
        let isChapterExist = (infoFile.name && infoFile.size) || (!infoFile.name && !infoFile.size && contentData?.chapters?.length > 0);

        return (
            <div className="AddInformationFileLayout BoxStyle">
                <label 
                    className={"ButtonText4 AddInformationButton " + (isChapterDisabled ? 'InfoButtonDisabled' : '')}
                    htmlFor="input-file"
                    onClick={(e) => {
                        // input 태그 클릭 막기 & remove 로직 수행
                        if (isChapterExist || isChapterDisabled) {
                            e.preventDefault();
                            handleRemoveInfoFile();
                        }
                    }}
                >
                    <UploadFileIcon color={isChapterDisabled ? '#B8BEC5' : '#000000'} size="24" />
                    {isChapterExist ? 'Remove Chapter Information' : 'Add Chapter Information'}
                </label>
                <input
                    type="file"
                    id="input-file"
                    style={{ display: 'none' }}
                    accept={'.txt, .json'}
                    onChange={(e) => {
                        setIsUploadDisabled(true);
                        setIsChapterDisabled(true);
                        setInputDisabled(true);
                        handleParseJsonFile(e);
                    }}
                />
            </div>
        )};

    const renderFileInfo = (
        <>
            <label className="Body2">File</label>
            <div className="ChapterFileBox">
                <div className="FileType">
                    <span className="ButtonText4">{getFileTypeText()}</span>
                </div>
                {contentData?.type === 'video' ? renderChapterButton() : null}
            </div>
            <div className="FileInfo">
                <div className="FileIcon">
                    <ContentIcon type={contentData.type} size={24} />
                </div>

                <span className="FileName Body1">{fileName}</span>
                <span className="Caption1 FileSize">{formatDiskSize(contentData.size, 2)}</span>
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
                value={contentType ? contentType.find(el => el.type === contentData.type) : null}
                isHideAll={true}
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
                Title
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
            <span className="Caption1 WordCount">{`${contentData.description ? contentData.description.length : 0} / 150`}</span>
        </>
    );


    const renderGroupTree = (
        <>
            <div className="GroupTreeBox BoxStyle">
                <TreeCheckBox data={groupsTreeData} onChange={handleChangeSelectTreeItem} checkedGroup={checkedGroupID} />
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
                        value={contentData.privacy_level ? privacyLevelItemList.find(el => el.type == contentData.privacy_level) : null}
                        onChange={handleChangePrivacyLevel}
                        isHideAll={true}
                    />
                    {contentData.privacy_level_description ? (
                        <span className="Caption1 PrivacyLevelDescription">
                            {contentData.privacy_level_description}
                        </span>
                    ) : null}
                </div>
            )}
            {contentData.privacy_level === groupPrivacyLevel.id ? renderGroupTree : null}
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
                <div key={`${contentData.updator_id}_thumbnailnone`} className="ThumbnailNone">
                    <ContentIcon type={contentData.type} size={40} />
                </div>,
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
                        {thumbnail && (
                            <div className="DeleteThumbnailButton" onClick={handleThumbnailDelete}>
                                <FilledCrossCircle size={16} />
                            </div>
                        )}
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

    const renderActionContent = (
        <div className="ContentUpdateActionContainer">
            <div className="ContentUpdateError">{errorMessage}</div>
            <ButtonFrame
                onClick={handleUpload}
                text={confirmButtonText}
                disabled={isUploadDisabled}
                // width={'164px'}
                // height={'48px'}
            />
        </div>
    );
    
    const renderUploadModalContent = (
        <div className="ContentUpdateModal">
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
        {contentData.blob && contentData.type && contentData.type !== 'image' ? (
            <div className="InfoBox"> {renderThumbnailBox()}</div>
        ) : null}
    </div>
    )

    const renderUpdateModalContent = (
        <div className="ContentUpdateModal">
            <div>
                <div className="ChapterFileBox">
                    <div>
                        <span className="Body2">Type : </span>
                        <span className="ButtonText4">{getFileTypeText()}</span>
                    </div>
                    {contentData?.type === 'video' ? renderChapterButton() : null}
                </div>
                {contentData?.type === 'video' ? renderVideoOptions : null}
            </div>
            <div className="InfoBox">{renderTitleInput}</div>
            <div className="InfoBox">{renderDescriptionInput}</div>
            <div className="InfoBox">{renderPrivacyLevel}</div>
            {updateValues && updateValues.type !== 'image' && updateValues.type !== 'note' ? (
                <div className="InfoBox"> {renderThumbnailBox()}</div>
            ) : null}
        </div>
    );

    return (
        <>
            <BaseFrameModal
                title={title}
                // confirmButtonText={confirmButtonText}
                contents={updateValues ? renderUpdateModalContent : renderUploadModalContent}
                isOpen={isOpen}
                isRightClose={true}
                // isDisabled={isUploadDisabled}
                onClick={handleClose}
                // onConfirm={handleUpload}
                width={'43.25rem'}
                height={'50.75rem'}
                action={renderActionContent}
                // isDisabled={ableToUpload}
            />
            {contentData.blob && (
                <AutoChapterCapturingModal
                    isOpen={isAutoCut}
                    onClose={() => setIsAutoCut(false)}
                    file={contentData.blob}
                />
            )}
            <ConfirmMessage
                isOpen={isValidConfirmOpen}
                onClose={() => setIsValidConfirmOpen(false)}
                title="Notice"
                message="This is not a valid information file. This file will be uploaded as a video file without chapters. Is this Okay?"
                onCancel={() => setIsValidConfirmOpen(false)}
                onConfirm={handleUpload}
                confirmButtonText="Upload"
                isBackDrop={true}
            />
        </>
    );
};

export default ContentUpdateModal;
