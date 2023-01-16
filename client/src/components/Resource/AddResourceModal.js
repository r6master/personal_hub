import * as React from 'react';
import BaseFrameModal from '../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import LinearProgress from '@mui/material/LinearProgress';
import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../utils/getBase64Async';
import { resetPrivacyLevel } from '../../actions';
import { IconButton, Box, Button, Typography } from '@mui/material';
import { Delete, PhotoCamera } from '@mui/icons-material';
import ContentCutIcon from '@mui/icons-material/ContentCut';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import Notification from '../Common/ETC/Notification';
import AutoChapterCapturingModal from '../Content/List/AutoChapterCapturingModal';
import { Document, Page, pdfjs } from 'react-pdf';
import moment from 'moment';
import * as commonTypes from '../type';
import BaseSelectBox from '../Common/SelectBox/BaseFrameV2';
import { useState } from 'react';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

function LinearProgressWithLabel(props) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress variant="determinate" {...props} />
            </Box>
            <Box sx={{ minWidth: 35 }}>
                <Typography variant="body2" color="text.secondary">{`${Math.round(
                    props.value,
                )}%`}</Typography>
            </Box>
        </Box>
    );
}

const AddResourceModal = props => {
    const {
        isOpen,
        onClose,
        onGroupModalOpen,
        onAddResource,
        uploadProgress,
        estimatedTime,
        isUploading,
        onCancelUpload,
    } = props;
    const dispatch = useDispatch();
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [resourceType, setResourceType] = React.useState(null);
    const [cotentType, setContentType] = React.useState(null);
    const [privacyLevelItem, setPrivacyLevelItem] = React.useState([]);
    const [informationProgress, setInformationProgress] = React.useState(0);
    const [ableToUpload, setAbleToUpload] = useState(true);
    const [isAutoChapterCapture, setIsAutoChapterCapture] = React.useState(false);
    const [values, setValues] = React.useState({
        company_id: '',
        description: '',
        name: '',
        privacy_level: '',
        size: '',
        thumbnail_file: '',
        title: '',
        blob: '',
        type: '',
        updator_id: '',
        version: '',
        chapter: null,
    });
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [pdfThumbnail, setPdfThumbnail] = React.useState('');

    React.useEffect(() => {
        if (isUploading) {
            resetModal();
        }
    }, [isUploading]);

    React.useEffect(() => {
        console.log(values);
    }, [values]);

    React.useEffect(() => {
        setValues({
            ...values,
            description: '',
            name: '',
            size: '',
            thumbnail_file: '',
            title: '',
            blob: '',
            version: '',
            chapter: null,
        });
    }, [values.type]);

    React.useEffect(() => {
        if (values.type && values.size) {
            setAbleToUpload(false);
        } else {
            setAbleToUpload(true);
        }
    }, [values.type, values.size]);

    React.useEffect(() => {
        let tempObject = {};
        privacy_level.map(element => {
            tempObject[element.level.toLowerCase()] = element.id;
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    React.useEffect(() => {
        if (isOpen) {
            let tempList = [];
            privacy_level.map(element => {
                tempList.push({ type: element.id, name: element.level });
            });
            setPrivacyLevelItem(tempList);
            setContentType(commonTypes.CONTENT_TYPE.filter(element => element.type !== 'bundle'));
            setValues({
                ...values,
                company_id: currentUserCompanyID,
                updator_id: currentUserID,
                type: resourceType,
                privacy_level: privacyLevel['company'],
            });
        }
    }, [isOpen]);

    const handleChangeTypeOption = element => {
        setResourceType(element.type);
        setValues({
            ...values,
            type: element.type,
        });
    };

    const importFileandPreview = (file, revoke) => {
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
                importFileandPreview(file).then(urlOfFIle => {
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

    const addPdf = async () => {
        // extract img file from pdf canvas
        const pdfCanvas = document.querySelector('.react-pdf__Page__canvas');
        const thumbnailDataURL = pdfCanvas.toDataURL('image/png');
        const thumbnailUrl = await fetch(thumbnailDataURL);
        const thumbnailBlob = await thumbnailUrl.blob();

        onAddResource({ ...values, thumbnail_file: thumbnailBlob });
    };

    const handleSave = () => {
        if (resourceType === 'pdf') return addPdf();

        onAddResource(values);
    };

    const resetModal = () => {
        setValues({
            company_id: '',
            description: '',
            name: '',
            privacy_level: privacyLevel['company'],
            size: '',
            thumbnail_file: '',
            title: '',
            blob: '',
            type: '',
            updator_id: '',
            version: '',
            chapter: null,
        });
        setInformationProgress(0);
        setThumbnailUrl('/icon/image.png');
        setPdfThumbnail('');
        dispatch(resetPrivacyLevel);
    };

    const handleClose = () => {
        resetModal();
        onClose();
    };

    const handleChangeThumbnail = prop => async event => {
        setThumbnailUrl(URL.createObjectURL(event.target.files[0]));
        setValues({
            ...values,
            thumbnail_file: await getBase64Async(event.target.files[0]),
        });
    };

    const handleChangeFile = prop => async event => {
        const sourceFile = event.target.files[0];

        const data = await getBase64Async(event.target.files[0]);

        if (sourceFile.type === 'application/pdf') {
            const pdfUrl = URL.createObjectURL(sourceFile);
            setPdfThumbnail(pdfUrl);
        }

        setValues({
            ...values,
            title: sourceFile.name.normalize('NFC'),
            size: sourceFile.size, //MB
            blob: sourceFile,
        });
    };

    const handlePasrseJsonFile = async event => {
        try {
            if (!values.blob) {
                setNotification({
                    open: true,
                    message: 'There is no video file.',
                    type: 'error',
                });
                return;
            }

            if (
                !event.target.files[0].type.includes('json') &&
                !event.target.files[0].type.includes('text')
            ) {
                setNotification({
                    open: true,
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
                        setNotification({
                            open: true,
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
                                setNotification({
                                    open: true,
                                    message: 'Keyword is not a string',
                                    type: 'error',
                                });
                                return;
                            }
                        });
                    }

                    let a = chapters[i].timestamp.split(':');
                    let seconds = +a[0] * 60 * 60 + +a[1] * 60 + +a[2];

                    await getVideoThumbnail(values.blob, seconds).then(data => {
                        chapters[i].thumbnail_file = data;
                    });

                    setInformationProgress(((i + 1) / chapters.length) * 100);
                }
            }

            setValues({
                ...values,
                chapters: chapters,
            });
            setNotification({
                open: true,
                message: 'Information File has been added successfully',
                type: 'success',
            });
        } catch (e) {
            setNotification({
                open: true,
                message: 'Information File could not be added',
                type: 'error',
            });
        }
    };

    const handleChangeInput = prop => async event => {
        setValues({
            ...values,
            [prop]: event.target.value,
        });
    };

    const handleThumbnailDelete = event => {
        setThumbnailUrl('/icon/image.png');
        setValues({
            ...values,
            thumbnail_file: null,
        });
    };

    const handleSelectPrivacyLevel = (prop, event) => {
        if (privacyLevel['group'] === event) onGroupModalOpen();
        setValues({
            ...values,
            [prop]: event,
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const getAcceptedFileTypes = () => {
        switch (resourceType) {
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

    const fetchPdfPage = pdfUrl => {
        return (
            <div className="ThumbnailBox">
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

    const renderContent = (
        <div className="AddResourceContainer">
            <div className="AddUploadBox">
                <BaseSelectBox title="Type" item={cotentType} onChange={handleChangeTypeOption} />
            </div>
            <div className="AddUploadBox">
                <label htmlFor="contained-button-file">
                    <input
                        accept={getAcceptedFileTypes()}
                        style={{ display: 'none' }}
                        id="contained-button-file"
                        multiple
                        value={''}
                        type="file"
                        onChange={handleChangeFile('blob')}
                    />
                    <Button
                        style={{ color: '#8F90A6', border: `1px solid #8F90A6` }}
                        variant="outlined"
                        component="span"
                    >
                        <FileUploadIcon />
                        Select a file
                    </Button>
                </label>
                <label>({getAcceptedFileTypes()})</label>
            </div>
            {resourceType === 'video' && (
                <button
                    className="DropdownButtonText CapturingButton"
                    onClick={() => {
                        if (values.blob) setIsAutoChapterCapture(!isAutoChapterCapture);
                    }}
                >
                    <ContentCutIcon />
                    Use Auto Chapter Capturing
                </button>
            )}
            {resourceType === 'video' && (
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
                        onChange={handlePasrseJsonFile}
                    />
                    <LinearProgressWithLabel value={informationProgress} />
                </div>
            )}
            <div className="AddInputBox">
                <label className="SmallTitle" htmlFor="title">
                    Title:
                </label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    value={values.title}
                    onChange={handleChangeInput('title')}
                />
            </div>
            <div className="AddInputBox">
                <label className="SmallTitle" htmlFor="description">
                    Description:
                </label>
                <input
                    type="text"
                    id="description"
                    name="description"
                    onChange={handleChangeInput('description')}
                    value={values.description}
                />
            </div>
            <div className="AddInputBox">
                <label className="SmallTitle" htmlFor="privacy_level">
                    Privacy Level:
                </label>
                {privacy_level && (
                    <SelectBaseFrame
                        title={'Privacy Level'}
                        width="20rem"
                        item={privacyLevelItem}
                        optionType={'privacy_level'}
                        onClick={handleSelectPrivacyLevel}
                        activateOption={values.privacy_level}
                    />
                )}
            </div>
            <div className="AddInputBox">
                <label className="SmallTitle" htmlFor="version">
                    Version:
                </label>
                <input
                    type="number"
                    id="version"
                    name="version"
                    step={0.1}
                    value={values.version}
                    onChange={handleChangeInput('version')}
                />
            </div>
            {pdfThumbnail && fetchPdfPage(pdfThumbnail)}
            {resourceType === 'model' && (
                <div className="AddInputBox">
                    <label className="SmallTitle" htmlFor="thumbnail">
                        Thumbnail:
                    </label>
                    <div className="ThumbnailBox">
                        <img alt="resource-thumbnail" src={thumbnailUrl} />
                        <span className="ThumbnailButtons">
                            <label htmlFor="icon-button-file">
                                <input
                                    accept={'.png, .jpg'}
                                    id="icon-button-file"
                                    type="file"
                                    onChange={handleChangeThumbnail('thumbnail_url')}
                                    style={{ display: 'none' }}
                                />
                                <IconButton
                                    color="primary"
                                    aria-label="upload picture"
                                    component="span"
                                >
                                    <PhotoCamera sx={{ color: 'blue' }} />
                                </IconButton>
                            </label>
                            <IconButton onClick={handleThumbnailDelete} component="span">
                                <Delete />
                            </IconButton>
                        </span>
                    </div>
                </div>
            )}
        </div>
    );

    const renderAction = (
        <div className="AddResourceActionContainer">
            <ButtonBaseFrame
                title="Cancel"
                isOutlined={true}
                isLoading={false}
                // onClick={handleClose}
                onClick={onClose}
                baseColor="#8F90A6"
                width="6.125rem"
                height="2rem"
                fontSize="1rem"
            />
            <ButtonBaseFrame
                title="Upload"
                isOutlined={true}
                isLoading={false}
                isDisabled={ableToUpload}
                onClick={handleSave}
                baseColor="#3E7BFA"
                width="6.125rem"
                height="2rem"
                fontSize="1rem"
            />
        </div>
    );

    const formatEstimatedTime = time => {
        const HOUR_IN_SEC = 3600;
        if (time === 0) return 'calculating...';
        if (parseInt(time / 60) === 0) return `${time} sec left...`;
        if (parseInt(time / HOUR_IN_SEC) === 0) return `${parseInt(time / 60)} min left...`;

        return `${parseInt(time / HOUR_IN_SEC)} hr ${parseInt(
            (time % HOUR_IN_SEC) / 60,
        )} min left...`;
    };
    const handleCancelUpload = () => {
        onCancelUpload();
        onClose();
    };

    const renderUploadAction = (
        <div className="AddResourceActionContainer">
            <div style={{ width: '31%' }}>
                {uploadProgress === 100 ? 'Finishing upload' : formatEstimatedTime(estimatedTime)}
            </div>
            <div
                style={{
                    width: '30%',
                    marginRight: '5.5rem',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                <LinearProgress
                    sx={{ height: '.7rem', borderRadius: '.5rem', width: '100%' }}
                    variant="determinate"
                    value={uploadProgress}
                />
                <span>{`  ${uploadProgress}%`}</span>
            </div>
            <div
                onClick={handleCancelUpload}
                style={{ color: '#1890ff', fontWeight: 'bold', cursor: 'pointer' }}
            >
                Cancel
            </div>
        </div>
    );

    return (
        <>
            <BaseFrameModal
                icon={null}
                title="Upload Resource"
                contents={renderContent}
                action={isUploading ? renderUploadAction : renderAction}
                isOpen={isOpen}
                width="26.625rem"
                height="auto"
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
            <AutoChapterCapturingModal
                isOpen={isAutoChapterCapture}
                onClose={() => setIsAutoChapterCapture(false)}
                file={values.blob}
            />
        </>
    );
};

export default AddResourceModal;
