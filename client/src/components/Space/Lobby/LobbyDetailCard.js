import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Card,
    CardHeader,
    Typography,
    CardContent,
    CardActions,
    Button,
    Avatar,
    AvatarGroup,
    Chip,
    FormGroup,
    FormControlLabel,
    Checkbox,
    FormControl,
    InputLabel,
    Input,
    InputAdornment,
    IconButton,
    Stack,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import PublicIcon from '@mui/icons-material/Public';
import PublicOffIcon from '@mui/icons-material/PublicOff';
import LockIcon from '@mui/icons-material/Lock';
import NoEncryptionIcon from '@mui/icons-material/NoEncryption';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import styles from '../Style/Space.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { getBase64Async } from '../../../utils/getBase64Async';
import {
    DetailCardHeaderTypographyPropsStyle,
    linkCopyStyle,
    ActionDetailCardStyle,
    SelectedMessageStyle,
    StackImage,
} from '../Style/SpaceStyle';
import { getLocalTime } from '../../../utils/getLocalTime';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { authorizeRequest } from '../../../utils/token';
import { fetchSpaceData, resetSpace, fetchSpaceListData } from '../../../actions';
import DeleteMessage from '../../Common/Modal/DeleteMessage';
import Trash from '../../Common/Button/Trash';
import Camera from '../../Common/Button/Camera';
import BaseFrame from '../../Common/Button/BaseFrame';
import * as ColorTypes from '../../Common/Style/ColorType';
import Notification from '../../Common/ETC/Notification';
import { useHistory } from 'react-router-dom';

const SpaceDetailCard = () => {
    const dispatch = useDispatch();
    const spaces = useSelector(state => state.spaces);
    const [loading, setLoading] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [isSave, setIsSave] = useState(true);
    const history = useHistory();
    const [values, setValues] = useState({
        title: null,
        description: null,
        password: null,
        is_public: null,
        showPassword: false,
        is_change_password: false,
        thumbnail_url: null,
    });
    const [thumbnail, setThumbnail] = useState(null);
    const [sampleImage, setSampleImage] = useState('/icon/image.png');
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        if (spaces.space !== null) initEditData();
    }, [spaces.space]);

    const initEditData = () => {
        setValues({
            title: spaces.space.title,
            description: spaces.space.description,
            password: null,
            is_public: spaces.space.is_public,
            showPassword: false,
            is_change_password: false,
            thumbnail_url: spaces.space.thumbnail_url,
        });
        setThumbnail(null);
        setIsSave(true);

        switch (spaces.space.type) {
            case 'video':
                setSampleImage(process.env.REACT_APP_VIDEO_SAMPLE);
                break;

            case 'image':
                setSampleImage(process.env.REACT_APP_IMAGE_SAMPLE);
                break;

            case 'audio':
                setSampleImage(process.env.REACT_APP_AUDIO_SAMPLE);
                break;

            case '3d':
                setSampleImage(process.env.REACT_APP_3D_SAMPLE);
                break;

            case '3da':
                setSampleImage(process.env.REACT_APP_3DA_SAMPLE);
                break;

            default:
                setSampleImage('/icon/image.png');
                break;
        }
    };

    // data edit function start
    const handleChange = prop => event => {
        setValues({ ...values, [prop]: event.target.value });
        setIsSave(false);
    };

    const handleChangeCheck = prop => event => {
        setValues({ ...values, [prop]: event.target.checked });
        setIsSave(false);
    };

    const handleChangeThumbnail = prop => async event => {
        setThumbnail(await getBase64Async(event.target.files[0]));
        setValues({ ...values, [prop]: URL.createObjectURL(event.target.files[0]) });
        setIsSave(false);
    };

    const handleThumbnailDelete = prop => event => {
        setValues({ ...values, [prop]: null });
        setIsSave(false);
    };
    // data edit function end

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleClickShowPassword = () => {
        setValues({
            ...values,
            showPassword: !values.showPassword,
        });
    };

    const handleMouseDownPassword = event => {
        event.preventDefault();
    };

    const handleSaveClick = async () => {
        setLoading(true);
        if (values.title === '') {
            setNotification({ open: true, message: 'title is required', type: 'error' });
            setLoading(false);
            return;
        }
        const request = await axios.put(
            '/api/space',
            {
                ...values,
                space_id: spaces.space.id,
                thumbnail_file: thumbnail,
                time_start: values.time_start,
            },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            setNotification({ open: true, message: message, type: 'success' });
            const page = spaces.current_page === 0 ? 0 : spaces.current_page - 1;
            dispatch(fetchSpaceListData(true, 6, page, null));
        } else {
            setNotification({ open: true, message: 'Space could not be modified', type: 'error' });
        }
        dispatch(fetchSpaceData(spaces.space.id, null));
        initEditData();
        setLoading(false);
        setIsEdit(false);
    };

    const handleOpenDeleteModal = () => {
        setIsDelete(true);
    };
    const handleCloseDeleteModal = () => {
        setIsDelete(false);
    };

    const handleDeleteClick = async () => {
        setLoading(true);
        const request = await axios.put(
            `/api/space_quit?space_id=${spaces.space.id}`,
            { space_id: spaces.space.id },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            const page = spaces.current_page === 0 ? 0 : spaces.current_page - 1;
            setNotification({ open: true, message: message, type: 'success' });
            dispatch(fetchSpaceListData(true, 6, page, null));
            dispatch(resetSpace());
        } else {
            setNotification({ open: true, message: 'Space could not be delete', type: 'error' });
        }
        initEditData();
        setLoading(false);
        setIsEdit(false);
        setIsDelete(false);
    };

    const handleCancelClick = () => {
        dispatch(fetchSpaceData(spaces.space.id, null));
        setIsEdit(false);
    };

    const handleClickEdit = () => {
        setIsEdit(true);
    };

    const handleClickJoin = async() => {
        if (spaces.space === null){
            setNotification({ open: true, message: 'No space selected', type: 'error' });
            return;
        }

        history.push(`/space/view/address=${spaces.space.address}`);
    };

    return (
        <Card className={styles.DetailCard}>
            <CardHeader
                className={styles.DetailCardHeader}
                titleTypographyProps={DetailCardHeaderTypographyPropsStyle}
                title="Detail"
            />
            {spaces.space !== null ? (
                <CardContent style={ActionDetailCardStyle}>
                    {isEdit ? (
                        <Stack>
                            <div className={styles.UploadBox}>
                                <Stack style={StackImage}>
                                    {values.thumbnail_url === null ? (
                                        <img alt="attachment" src={sampleImage} className={styles.ThumbnailImage}/>
                                    ) : (
                                        <img
                                            src={values.thumbnail_url}
                                            className={styles.ThumbnailImage}
                                        />
                                    )}
                                    <span>
                                        <Camera onChange={handleChangeThumbnail('thumbnail_url')} />
                                        <Trash onClick={handleThumbnailDelete('thumbnail_url')} />
                                    </span>
                                </Stack>
                            </div>
                            <FormGroup>
                                <FormControl variant="standard">
                                    <InputLabel htmlFor="component-simple">Title</InputLabel>
                                    <Input
                                        required
                                        id="component-simple"
                                        value={values.title}
                                        onChange={handleChange('title')}
                                    />
                                </FormControl>
                                <FormControl variant="standard">
                                    <InputLabel htmlFor="component-simple">Description</InputLabel>
                                    <Input
                                        id="component-simple"
                                        value={values.description}
                                        onChange={handleChange('description')}
                                    />
                                </FormControl>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            value={values.is_password}
                                            onChange={handleChangeCheck('is_change_password')}
                                        />
                                    }
                                    label="Password change"
                                />
                                {values.is_change_password && (
                                    <FormControl variant="standard">
                                        <InputLabel htmlFor="standard-adornment-password">
                                            Password
                                        </InputLabel>
                                        <Input
                                            id="standard-adornment-password"
                                            type={values.showPassword ? 'text' : 'password'}
                                            value={values.password}
                                            onChange={handleChange('password')}
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        aria-label="toggle password visibility"
                                                        onClick={handleClickShowPassword}
                                                        onMouseDown={handleMouseDownPassword}
                                                    >
                                                        {values.showPassword ? (
                                                            <VisibilityOffIcon />
                                                        ) : (
                                                            <VisibilityIcon />
                                                        )}
                                                    </IconButton>
                                                </InputAdornment>
                                            }
                                        />
                                    </FormControl>
                                )}
                                <FormControlLabel
                                    control={<Checkbox onChange={handleChangeCheck('is_public')} />}
                                    label="Public"
                                />
                            </FormGroup>
                        </Stack>
                    ) : (
                        <Stack>
                            {values.thumbnail_url === null ? (
                                <img alt="attachment" src={sampleImage} className={styles.ThumbnailImage}/>
                            ) : (
                                <img src={values.thumbnail_url} className={styles.ThumbnailImage} />
                            )}

                            <article>
                                <Typography variant="subtitle2">Title</Typography>
                                <Typography variant="caption">{spaces.space.title}</Typography>
                            </article>
                            <article>
                                <Typography variant="subtitle2">Description</Typography>
                                <Typography variant="caption">
                                    {spaces.space.description}
                                </Typography>
                            </article>
                            <article>
                                <Typography variant="subtitle2">Password required</Typography>
                                <Typography variant="caption">
                                    {spaces.space.is_password ? (
                                        <LockIcon fontSize="small" />
                                    ) : (
                                        <NoEncryptionIcon fontSize="small" />
                                    )}
                                </Typography>
                            </article>
                            <article>
                                <Typography variant="subtitle2">Public</Typography>
                                <Typography variant="caption">
                                    {spaces.space.is_public ? (
                                        <PublicIcon fontSize="small" />
                                    ) : (
                                        <PublicOffIcon fontSize="small" />
                                    )}
                                </Typography>
                            </article>
                        </Stack>
                    )}
                    <Stack>
                        <article>
                            <Typography variant="subtitle2">Owner</Typography>
                            <Typography variant="caption">{spaces.space.email}</Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Created</Typography>
                            <Typography variant="caption">
                                {getLocalTime(spaces.space.time_create).fullDate}
                            </Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Started</Typography>
                            <Typography variant="caption">
                                {getLocalTime(spaces.space.time_start).fullDate}
                            </Typography>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Users</Typography>

                            {spaces.space.space_entry_users.length !== 0 && (
                                <AvatarGroup max={4} className={styles.AvatarBox}>
                                    {spaces.space.space_entry_users.map(element => {
                                        if (element.profile_url === null) {
                                            return (
                                                <Avatar
                                                    alt={
                                                        element.first_name[0] + element.last_name[0]
                                                    }
                                                    sx={{ bgcolor: element.profile_color }}
                                                >
                                                    {element.first_name[0].toUpperCase()}
                                                    {element.last_name[0].toUpperCase()}
                                                </Avatar>
                                            );
                                        }
                                        return (
                                            <Avatar
                                                alt={element.first_name[0] + element.last_name[0]}
                                                src={element.profile_url}
                                            />
                                        );
                                    })}
                                </AvatarGroup>
                            )}
                        </article>
                        <article>
                            <Typography variant="subtitle2">Contents</Typography>
                            <div className={styles.contentsBox}>
                                {spaces.space.contents.map(element => {
                                    return <Chip icon={<ViewInArIcon />} label="contents1" />;
                                })}
                            </div>
                        </article>
                        <article>
                            <Typography variant="subtitle2">Connect Address</Typography>
                            <CopyToClipboard
                                text={`${window.location.href.split('lobby')[0]}view/address=${spaces.space.address}`}
                            >
                                <Button style={linkCopyStyle}>
                                {`${window.location.href.split('lobby')[0]}view/address=${spaces.space.address}`}
                                </Button>
                            </CopyToClipboard>
                        </article>
                    </Stack>
                    {isEdit ? (
                        <Stack>
                            <CardActions>
                                <BaseFrame
                                    onClick={handleSaveClick}
                                    icon={<SaveIcon />}
                                    isDisabled={isSave}
                                    isOutlined={true}
                                    isLoading={false}
                                    width="100%"
                                    colorType={ColorTypes.BLUE}
                                    loadingPosition="start"
                                    title="Save"
                                />
                            </CardActions>
                            <CardActions>
                                <BaseFrame
                                    onClick={handleCancelClick}
                                    icon={<CloseIcon />}
                                    isOutlined={true}
                                    isLoading={false}
                                    width="100%"
                                    colorType={ColorTypes.GRAY}
                                    loadingPosition="start"
                                    title="Cancel"
                                />
                            </CardActions>
                        </Stack>
                    ) : (
                        <Stack>
                            <CardActions>
                                <BaseFrame
                                    onClick={handleClickJoin}
                                    icon={<EditIcon />}
                                    isOutlined={true}
                                    isLoading={false}
                                    width="100%"
                                    colorType={ColorTypes.GRAY}
                                    loadingPosition="start"
                                    title="Join"
                                />
                            </CardActions>
                            <CardActions>
                                <BaseFrame
                                    onClick={handleClickEdit}
                                    icon={<EditIcon />}
                                    isOutlined={false}
                                    isLoading={false}
                                    width="100%"
                                    colorType={ColorTypes.BLUE}
                                    loadingPosition="start"
                                    title="Edit"
                                />
                            </CardActions>
                            <CardActions>
                                <BaseFrame
                                    onClick={handleOpenDeleteModal}
                                    icon={<DeleteIcon />}
                                    isOutlined={false}
                                    isLoading={loading}
                                    width="100%"
                                    colorType={ColorTypes.RED}
                                    loadingPosition="start"
                                    title="Delete"
                                />
                            </CardActions>
                        </Stack>
                    )}
                    <DeleteMessage
                        visible={isDelete}
                        title="Delete Space"
                        message="Are you sure you want to delete the following space? This action is
                                    irreversible"
                        deleteObjectName={spaces.space.title}
                        onClose={handleCloseDeleteModal}
                        onDelete={handleDeleteClick}
                    />
                </CardContent>
            ) : (
                <Typography style={SelectedMessageStyle}>Select a row for detail</Typography>
            )}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </Card>
    );
};
export default SpaceDetailCard;
