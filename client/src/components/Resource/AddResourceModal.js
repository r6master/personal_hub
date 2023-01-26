import * as React from 'react';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import LinearProgress from '@mui/material/LinearProgress';
import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../utils/getBase64Async';
import { resetPrivacyLevel } from '../../actions';
import { Button, TextareaAutosize } from '@mui/material';

import ContentCutIcon from '@mui/icons-material/ContentCut';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import Notification from '../Common/ETC/Notification';
import AutoChapterCapturingModal from '../Content/List/AutoChapterCapturingModal';
import { Document, Page, pdfjs } from 'react-pdf';
import moment from 'moment';
import * as commonTypes from '../type';
import BaseSelectBox from '../Common/SelectBox/BaseFrameV2';
import { useState } from 'react';
import BaseFrame from '../Common/Modal/BaseFrameV2';
import Plus from '../Common/Icon/Plus';
import Image from '../Common/Icon/Image2';
import Camera from '../Common/Icon/Camera';
import CrossSmall from '../Common/Icon/CrossSmall';
import ContentIcon from '../Common/ETC/ContentIcon';
import numberFormatter from '../../utils/numberFormatter';
import CrossSmall2 from '../Common/Icon/CrossSmall2';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

// function LinearProgressWithLabel(props) {
//     return (
//         <Box sx={{ display: 'flex', alignItems: 'center' }}>
//             <Box sx={{ width: '100%', mr: 1 }}>
//                 <LinearProgress variant="determinate" {...props} />
//             </Box>
//             <Box sx={{ minWidth: 35 }}>
//                 <Typography variant="body2" color="text.secondary">{`${Math.round(
//                     props.value,
//                 )}%`}</Typography>
//             </Box>
//         </Box>
//     );
// }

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
    // const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const [thumbnailUrl, setThumbnailUrl] = React.useState('');
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [resourceType, setResourceType] = React.useState('');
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
        privacy_level_description: '',
        size: '',
        thumbnail_file: '',
        title: '',
        blob: '',
        type: '',
        updator_id: '',
        version: '',
        chapter: null,
    });
    const [fileName, setFileName] = React.useState('');
    const [selectFileDisabled, setSelectFileDisabled] = React.useState(true);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [pdfThumbnail, setPdfThumbnail] = React.useState('');

    // React.useEffect(() => {
    //     console.log(values);
    // }, [values]);

    React.useEffect(() => {
        if (isUploading) {
            resetModal();
        }
    }, [isUploading]);

    React.useEffect(() => {
        if (values.type !== '') {
            setSelectFileDisabled(false);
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
        }

        if (!values.type) {
            setSelectFileDisabled(true);
        }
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
            privacy_level.map(levelInfo => {
                tempList.push({
                    type: levelInfo.id,
                    name: levelInfo.level,
                    description: levelInfo.description,
                });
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
        setResourceType(null);
        setFileName('');
        setInformationProgress(0);
        setThumbnailUrl('');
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
        setFileName(sourceFile.name.normalize('NFC'));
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
        setThumbnailUrl('');
        setValues({
            ...values,
            thumbnail_file: null,
        });
    };

    const handleSelectPrivacyLevel = prop => {
        if (privacyLevel['group'] === prop.type) onGroupModalOpen();
        setValues({
            ...values,
            privacy_level: prop.type,
            privacy_level_description: prop.description,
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

    const renderFileButton = (
        <>
            <label
                htmlFor="contained-button-file"
                style={selectFileDisabled ? { backgroundColor: 'gray' } : null}
            >
                <input
                    accept={getAcceptedFileTypes()}
                    style={{ display: 'none' }}
                    id="contained-button-file"
                    multiple
                    disabled={selectFileDisabled}
                    type="file"
                    onChange={handleChangeFile('blob')}
                />
                <Button
                    // style={{
                    //     color: '#4C4C4C',
                    //     border: `1px solid #E6E6E6`,
                    //     borderRadius: '.5rem',
                    //     padding: '0.5rem 1rem',
                    //     display: 'flex',
                    //     gap: '0.5rem',
                    // }}
                    variant="outlined"
                    component="span"
                >
                    <Plus size={16} color={'#3E7BFA'} />
                    <span className="ButtonText3">Select File</span>
                </Button>
            </label>
            {/* <label>({getAcceptedFileTypes()})</label> */}
        </>
    );

    const renderFileInfo = (
        <div className="AddInputBox">
            <label className="Body2">File</label>

            <div className="BoxStyle FileInfo">
                <div className="FileIcon">
                    <ContentIcon type={values.type} size={18} />
                </div>

                <span className="FileName Body1">{fileName}</span>
                <span className="Inter">{numberFormatter(values.size, 2)}</span>
                <div className="RemoveFileButton" onClick={resetModal}>
                    <CrossSmall2 />
                </div>
            </div>
        </div>
    );

    const renderContent = (
        <div className="AddResourceContainer">
            {fileName ? (
                renderFileInfo
            ) : (
                <div className="AddUploadBox">
                    <BaseSelectBox
                        title="Type"
                        item={cotentType}
                        onChange={handleChangeTypeOption}
                        color={'#4C4C4C'}
                    />
                    {renderFileButton}
                </div>
            )}
            {/* <div className="AddUploadBox">
 
            </div> */}
            {resourceType === 'video' && (
                <div>
                    <button
                        className="DropdownButtonText CapturingButton"
                        onClick={() => {
                            if (values.blob) setIsAutoChapterCapture(!isAutoChapterCapture);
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
                            onChange={handlePasrseJsonFile}
                        />
                        {/* <LinearProgressWithLabel value={informationProgress} /> */}
                    </div>
                </div>
            )}

            <div className="AddInputBox">
                <label className="Body2" htmlFor="title">
                    Title
                </label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    className="BoxStyle InputText"
                    value={values.title}
                    onChange={handleChangeInput('title')}
                />
            </div>
            <div className="AddInputBox">
                <label className="Body2" htmlFor="description">
                    Description(Optional)
                </label>
                <TextareaAutosize
                    className="BoxStyle InputText"
                    style={{ resize: 'none' }}
                    id="description"
                    name="description"
                    minRows={1}
                    onChange={handleChangeInput('description')}
                    value={values.description}
                />
            </div>
            <div className="AddInputBox">
                <label className="Body2" htmlFor="privacy_level">
                    Privacy Level
                </label>
                {privacy_level && (
                    <>
                        <BaseSelectBox
                            title={'Privacy Level'}
                            item={privacyLevelItem}
                            optionType={'privacy_level'}
                            onChange={handleSelectPrivacyLevel}
                            style={{ padding: '11.5px 12px', borderRadius: '4px', height: '43px' }}
                        />
                        <span className="Caption1 PrivacyLevelDescription">
                            {values.privacy_level_description}
                        </span>
                    </>
                )}
            </div>
            <div className="AddInputBox">
                <label className="Body2" htmlFor="version">
                    Version
                </label>
                <input
                    className="BoxStyle"
                    type="number"
                    id="version"
                    name="version"
                    step={0.1}
                    value={values.version}
                    onChange={handleChangeInput('version')}
                />
            </div>

            {pdfThumbnail && fetchPdfPage(pdfThumbnail)}
            {/* {resourceType === 'model' && ( */}
            {
                <div className="AddInputBox">
                    <label className="Body2" htmlFor="thumbnail">
                        Thumbnail(Optional)
                    </label>
                    <div className="ThumbnailBox">
                        {thumbnailUrl ? (
                            <img alt="resource-thumbnail" src={thumbnailUrl} />
                        ) : (
                            <div className="NoThumbnail">
                                <Image size={32} />
                            </div>
                        )}
                        <span className="ThumbnailButton BoxStyle">
                            <label htmlFor="icon-button-file">
                                <input
                                    accept={'.png, .jpg'}
                                    id="icon-button-file"
                                    type="file"
                                    onChange={handleChangeThumbnail('thumbnail_url')}
                                    style={{ display: 'none' }}
                                />

                                <Camera />
                            </label>
                            {/* <IconButton onClick={handleThumbnailDelete} component="span">
                                <Delete />
                            </IconButton> */}
                        </span>
                        <div className="DeleteThumbnailButton" onClick={handleThumbnailDelete}>
                            <CrossSmall />
                        </div>
                    </div>
                </div>
            }
        </div>
    );

    // const renderAction = (
    //     <div className="AddResourceActionContainer">
    //         <ButtonBaseFrame
    //             title="Cancel"
    //             isOutlined={true}
    //             isLoading={false}
    //             onClick={handleClose}
    //             // onClick={onClose}
    //             baseColor="#8F90A6"
    //             width="6.125rem"
    //             height="2rem"
    //             fontSize="1rem"
    //         />
    //         <ButtonBaseFrame
    //             title="Upload"
    //             isOutlined={true}
    //             isLoading={false}
    //             isDisabled={ableToUpload}
    //             onClick={handleSave}
    //             baseColor="#3E7BFA"
    //             width="6.125rem"
    //             height="2rem"
    //             fontSize="1rem"
    //         />
    //     </div>
    // );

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
            <BaseFrame
                icon={null}
                title="Upload Content"
                contents={renderContent}
                // action={isUploading ? renderUploadAction : renderAction}
                isOpen={isOpen}
                width="43.25rem"
                // height="55.25rem"
                confirmButtonText={'Upload'}
                isClose={true}
                isDisabled={ableToUpload}
                action={null}
                onClick={handleClose}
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
