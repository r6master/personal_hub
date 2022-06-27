import * as React from 'react';
import axios from 'axios';
import { authorizeRequest, fetchToken } from '../../utils/token';
import BaseFrameModal from '../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import SelectBaseFrame from '../Common/SelectBox/BaseFrame';

import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../utils/getBase64Async';
import {
    changeResourceGroup,
    fetchResourceGroup,
    resetResourceGroup,
    deleteResource,
} from '../../actions';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../actions';
import { IconButton, Input, Button } from '@mui/material';
import { Delete, PhotoCamera } from '@mui/icons-material';

const AddResourceModal = props => {
    const {
        isOpen,
        onClose,
        resourceType,
        currentUserID,
        currentUserCompanyID,
        onGroupModalOpen,
        onAddResource,
        onLoad
    } = props;
    const dispatch = useDispatch();
    const privacy_level = useSelector(state => state.privacy_level);
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const [privacyLevelItem, setPrivacyLevelItem] = React.useState([]);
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
        return () => {
            dispatch(resetPrivacyLevel());
        };
    }, []);

    React.useEffect(() => {
        setPrivacyLevelItem([
            { type: privacy_level['public'], name: 'Public' },
            { type: privacy_level['private'], name: 'Private' },
            { type: privacy_level['group'], name: 'Group' },
            { type: privacy_level['company'], name: 'Company' },
        ]);
    }, [privacy_level]);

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
        onLoad();
        setValues({
            ...values,
            title: event.target.files[0].name,
            size: event.target.files[0].size,
            blob: await getBase64Async(event.target.files[0]),
        });
        onLoad();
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
                </label>
                <label>({getAcceptedFileTypes()})</label>
            </div>
            <div className="AddInputBox">
                <label className="H8" htmlFor="title">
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
                <label className="H8" htmlFor="description">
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
                <label className="H8" htmlFor="privacy_level">
                    Privacy Level:
                </label>
                {privacy_level && (
                    <SelectBaseFrame
                        title={
                            'Public'
                        }
                        width="20rem"
                        item={privacyLevelItem}
                        optionType={'privacy_level'}
                        onClick={handleSelectPrivacyLevel}
                        activateOption={values.privacy_level}
                    />
                )}
            </div>
            <div className="AddInputBox">
                <label className="H8" htmlFor="version">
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
                    <label className="H8" htmlFor="thumbnail">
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
                onClick={() => onAddResource(values)}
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
