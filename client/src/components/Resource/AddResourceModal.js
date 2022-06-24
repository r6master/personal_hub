import * as React from 'react';
import BaseFrameModal from '../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { useDispatch, useSelector } from 'react-redux';
import {IconButton, FormControl, Select, MenuItem } from '@mui/material';
import {
    FormControlStyle,
    GroupButtonStyle,
    MenuPropsStyle,
    SelectStyle,
} from './Style/ResourceStyle';
import { Delete, MoreVert, PhotoCamera } from '@mui/icons-material';

const AddResourceModal = props => {
    const { isOpen, onClose, user } = props;
    const privacy_level = useSelector(state => state.privacy_level);
    const [isGroupModalVisible, setIsGroupModalVisible] = React.useState(false);
    const [isGroupPath, setIsGroupPath] = React.useState(false);
    const [values, setValues] = React.useState({
        title: '',
        description: '',
        privacy_level: null,
    });

    const handleGroupModalOpen = () => {
        setIsGroupModalVisible(true);
        setIsGroupPath(false);
    };

    const renderContent = (
        <div className="AddResourceContainer">
            <div>
                <ButtonBaseFrame
                    icon={<FileUploadIcon />}
                    title="Select a file"
                    isOutlined={true}
                    isLoading={false}
                    onClick={null}
                    baseColor="#8F90A6"
                    width="10.262999999999998rem"
                    height="2rem"
                    fontSize="1rem"
                />
            </div>
            <div className="AddInputBox">
                <label className="H8" htmlFor="title">
                    Title:
                </label>
                <input type="text" id="title" name="title" />
            </div>
            <div className="AddInputBox">
                <label className="H8" htmlFor="title">
                    Description:
                </label>
                <input type="text" id="title" name="title" />
            </div>
            <div className="AddInputBox">
                <label className="H8" htmlFor="privacy_level">
                    Privacy Level:
                </label>

                <FormControl size="small" sx={FormControlStyle}>
                    <Select
                        value={values.privacy_level}
                        onChange={null}
                        sx={SelectStyle}
                        MenuProps={MenuPropsStyle}
                        name={'privacy_level'}
                    >
                        <MenuItem value={privacy_level.public}>PUBLIC</MenuItem>
                        <MenuItem value={privacy_level.company}>COMPANY</MenuItem>
                        <MenuItem value={privacy_level.group}>GROUP</MenuItem>
                        <MenuItem value={privacy_level.private}>PRIVATE</MenuItem>
                    </Select>
                    {values.privacy_level === privacy_level.group && (
                        <IconButton
                            onClick={handleGroupModalOpen}
                            sx={GroupButtonStyle}
                            component="div"
                            size="small"
                        >
                            <MoreVert />
                        </IconButton>
                    )}
                </FormControl>
            </div>
            <div className="AddInputBox">
                <label className="H8" htmlFor="title">
                    Version:
                </label>
                <input type="text" id="title" name="title" />
            </div>
            <div></div>
        </div>
    );

    const renderAction = (
        <div className="AddResourceActionContainer">
            <ButtonBaseFrame
                title="Cancel"
                isOutlined={true}
                isLoading={false}
                onClick={null}
                baseColor="#8F90A6"
                width="6.125rem"
                height="2rem"
                fontSize="1rem"
            />
            <ButtonBaseFrame
                title="Add"
                isOutlined={true}
                isLoading={false}
                onClick={null}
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
                width="35.625rem"
                height="44.5rem"
            />
        </>
    );
};

export default AddResourceModal;
