import * as React from 'react';
import BaseFrameModal from '../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';
import LinearProgress from '@mui/material/LinearProgress';

import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../utils/getBase64Async';
import {
    fetchResourceGroup,
} from '../../actions';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../actions';
import { IconButton, Box, Button, Typography } from '@mui/material';
import { Delete, PhotoCamera } from '@mui/icons-material';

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
        resourceType,
        onGroupModalOpen,
        onAddResource,
    } = props;
    const dispatch = useDispatch();
    const privacy_level = useSelector(state => state.privacy_level);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const [privacyLevelItem, setPrivacyLevelItem] = React.useState([]);
    const [progress, setProgress] = React.useState(0);
    const [values, setValues] = React.useState({
        company_id: null,
        description: null,
        name: null,
        privacy_level: null,
        size: null,
        thumbnail: null,
        title: null,
        blob: null,
        type: null,
        updator_id: null,
    });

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
        setValues({
            ...values,
            company_id: currentUserCompanyID,
            updator_id: currentUserID,
            type: resourceType,
        });
    }, [isOpen]);

    React.useEffect(() => {
        setPrivacyLevelItem([
            { type: privacy_level['public'], name: 'Public' },
            { type: privacy_level['private'], name: 'Private' },
            { type: privacy_level['group'], name: 'Group' },
            { type: privacy_level['company'], name: 'Company' },
        ]);
        setValues({
            ...values,
            privacy_level: privacy_level['company'],
        });
    }, [privacy_level]);

    React.useEffect(() => {
        setPrivacyLevelItem([
            { type: privacy_level['public'], name: 'Public' },
            { type: privacy_level['private'], name: 'Private' },
            { type: privacy_level['group'], name: 'Group' },
            { type: privacy_level['company'], name: 'Company' },
        ]);
    }, [privacy_level]);

    const handleSave = () =>{
        onAddResource(values);
        handleClose();
    }

    const handleClose = () => {
        setValues({
            company_id: null,
            description: null,
            name: null,
            privacy_level: null,
            size: null,
            thumbnail: null,
            title: null,
            blob: null,
            type: null,
            updator_id: null,
        });
        setProgress(0);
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
            thumbnail: null,
        });
    };

    const handleSelectPrivacyLevel = (prop, event) => {
        if (privacy_level['group'] === event) onGroupModalOpen();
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
