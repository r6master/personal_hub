import * as React from 'react';
import BaseFrameModal from '../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import LinearProgress from '@mui/material/LinearProgress';

import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../utils/getBase64Async';
import { fetchResourceGroup } from '../../actions';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../actions';
import { IconButton, Box, Button, Typography } from '@mui/material';
import { Delete, PhotoCamera } from '@mui/icons-material';

import { Document, Page, pdfjs } from 'react-pdf';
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
    const { isOpen, onClose, resourceType, onGroupModalOpen, onAddResource } = props;
    const dispatch = useDispatch();
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [privacyLevelItem, setPrivacyLevelItem] = React.useState([]);
    const [progress, setProgress] = React.useState(0);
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
    });

    const [pdfThumbnail, setPdfThumbnail] = React.useState('');

    React.useEffect(() => {
        dispatch(fetchPrivacyLevelData());
        dispatch(fetchResourceGroup());
        setValues({
            ...values,
            company_id: currentUserCompanyID,
            updator_id: currentUserID,
            type: resourceType,
        });
    }, []);

    React.useEffect(() => {
        let tempObject = {};
        privacy_level.map(element => {
            tempObject[element.level.toLowerCase()] = element.id;
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    React.useEffect(() => {
        setValues({
            ...values,
            company_id: currentUserCompanyID,
            updator_id: currentUserID,
            type: resourceType,
        });
        return () => {
            dispatch(resetPrivacyLevel());
        };
    }, [isOpen]);

    React.useEffect(() => {
        let tempList = [];
        privacy_level.map(element => {
            tempList.push({ type: element.id, name: element.level });
        });
        setPrivacyLevelItem(tempList);
        setValues({
            ...values,
            privacy_level: privacyLevel['company'],
        });
    }, [privacy_level]);

    const addPdf = async () => {
        // extract img file from pdf canvas
        const pdfCanvas = document.querySelector('.react-pdf__Page__canvas');
        const thumbnailDataURL = pdfCanvas.toDataURL('image/png');
        const thumbnailUrl = await fetch(thumbnailDataURL);
        const thumbnailBlob = await thumbnailUrl.blob();

        onAddResource({ ...values, thumbnail_file: await getBase64Async(thumbnailBlob) });

        handleClose();
    };

    const handleSave = () => {
        if (resourceType === 'pdf') return addPdf();

        onAddResource(values);
        handleClose();
    };

    const handleClose = () => {
        setValues({
            company_id: null,
            description: null,
            name: null,
            privacy_level: null,
            size: null,
            thumbnail_file: null,
            title: null,
            blob: null,
            type: null,
            updator_id: null,
        });
        setProgress(0);
        setThumbnailUrl('/icon/image.png');
        setPdfThumbnail('');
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
        if (event.target.files[0].type === 'application/pdf') {
            const pdfUrl = URL.createObjectURL(event.target.files[0]);
            setPdfThumbnail(pdfUrl);
        }

        setValues({
            ...values,
            title: event.target.files[0].name,
            size: event.target.files[0].size,
            blob: await getBase64Async(event.target.files[0], handleOnProgress),
        });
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

    const handleOnProgress = event => {
        if (event.loaded && event.total) {
            const percent = (event.loaded / event.total) * 100;
            setProgress(percent);
        }
    };

    const renderPdfPreview = pdfUrl => {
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
                <label htmlFor="contained-button-file">
                    <input
                        accept={getAcceptedFileTypes()}
                        style={{ display: 'none' }}
                        id="contained-button-file"
                        multiple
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
                    <LinearProgressWithLabel value={progress} />
                </label>
                <label>({getAcceptedFileTypes()})</label>
            </div>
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
            {pdfThumbnail && renderPdfPreview(pdfThumbnail)}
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
                onClick={handleClose}
                baseColor="#8F90A6"
                width="6.125rem"
                height="2rem"
                fontSize="1rem"
            />
            <ButtonBaseFrame
                title="Add"
                isOutlined={true}
                isLoading={false}
                onClick={handleSave}
                baseColor="#3E7BFA"
                width="6.125rem"
                height="2rem"
                fontSize="1rem"
            />
        </div>
    );

    return (
        <>
            <BaseFrameModal
                icon={null}
                title="Add Resource"
                contents={renderContent}
                action={renderAction}
                isOpen={isOpen}
                width="26.625rem"
                height="auto"
            />
        </>
    );
};

export default AddResourceModal;
