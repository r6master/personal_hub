import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Setting from '../../Common/Icon/Settings';
import GuideCard from './GuideCard';
import '../Style/Guide.css';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import {
    changeGuideGroup,
    changeGuideInput,
    fetchGuideGroup,
    resetGuideGroup,
    setDefaultGuidePrivacyLevel,
} from '../../../actions';
import { authorizeRequest } from '../../../utils/token';
import Axios from 'axios';
import AssignGroupModal from '../../Modals/AssignGroupModal';
import { IconButton } from '@mui/material';
import { MoreVert } from '@mui/icons-material';

function Settings(props) {
    const dispatch = useDispatch();

    const type = useSelector(state => state.guide.data.type);
    const guide_id = useSelector(state => state.guide.data.id);
    const guide_group = useSelector(state => state.guide_group);
    const guide_mode = useSelector(state => state.guide_mode);
    const privacy_level = useSelector(state => state.privacy_level);
    const guide_privacy_level = useSelector(state => state.guide.data.privacy_level);
    const user_comapny_id = useSelector(state => state.current_user.data.company_id);
    const is_modifying = useSelector(state => state.is_modifying);

    const [typeChecked, setTypeChecked] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState({ privacy_level: null });
    const [selectItems, setSelectItems] = useState([]);
    const [isGroupBtnVisible, setIsGroupBtnVisible] = useState(false);
    const [isGroupModalVisible, setIsGroupModalVisible] = useState(false);
    const [groupPath, setGroupPath] = useState('');

    useEffect(() => {
        if (privacy_level.public) {
            setSelectItems([
                { type: privacy_level.public, name: 'PUBLIC' },
                { type: privacy_level.company, name: 'COMPANY' },
                { type: privacy_level.group, name: 'GROUP' },
                { type: privacy_level.private, name: 'PRIVATE' },
            ]);
        }

        if (privacy_level.public !== '') {
            dispatch(setDefaultGuidePrivacyLevel(getDefaultPrivacyLevel()));
            setPrivacyLevel({ privacy_level: getDefaultPrivacyLevel() });
        }
    }, [privacy_level.public, guide_mode]);

    useEffect(() => {
        setTypeChecked(type.toLowerCase());
    }, [type]);

    useEffect(() => {
        if (guide_mode === 'VIEW') {
            setPrivacyLevel({ privacy_level: getDefaultPrivacyLevel() });
        }
    }, [guide_privacy_level]);

    const onGroupModalOpen = () => {
        setIsGroupModalVisible(!isGroupModalVisible);
    };

    const getDefaultPrivacyLevel = () => {
        if (guide_mode === 'VIEW') {
            return guide_privacy_level;
        } else {
            if (user_comapny_id) {
                return privacy_level.company;
            } else {
                return privacy_level.public;
            }
        }
    };

    const handleChange = e => {
        // setTypeChecked(e.target.value);
        dispatch(changeGuideInput(e.target.value, 'type'));
    };

    const handlePrivacyLevelChange = (optionType, value) => {
        dispatch(resetGuideGroup());
        setGroupPath('');
        if (value === privacy_level.group) {
            onGroupModalOpen();
            setIsGroupBtnVisible(true);
            guide_mode === 'VIEW' && dispatch(fetchGuideGroup(guide_id));
        } else {
            setIsGroupBtnVisible(false);
        }
        setPrivacyLevel({
            [optionType]: value,
        });
        dispatch(changeGuideInput(value, 'privacy_level'));
    };

    const handleGroupPath = async () => {
        let path = '';
        for (let i = 0; i < guide_group.data.length; i++) {
            const request = await Axios.get(
                `/api/group_hierarchy?group_id=${guide_group.data[i]}`,
                authorizeRequest(),
            );
            path = request.data.path + '\n' + path;
            setGroupPath(path);
        }
    };

    const renderGuideGroupList = () => {
        if (groupPath === '') handleGroupPath();
        return (
            (isGroupBtnVisible || guide_privacy_level === privacy_level.group) &&
            groupPath !== '' && (
                <div className="AssignedGroup">
                    <label htmlFor="assignedGroup" className="H8">
                        Assigned Group:
                    </label>
                    <span id="assignedGroup">
                        {groupPath
                            .split('\n')
                            .sort()
                            .map(line => {
                                return (
                                    <span key={line}>
                                        {line}
                                        <br />
                                    </span>
                                );
                            })}
                    </span>
                </div>
                // <Form.Item label="Assigned Group">
                //     <Typography>
                //         {groupPath
                //             .split('\n')
                //             .sort()
                //             .map(line => {
                //                 return (
                //                     <span>
                //                         {line}
                //                         <br />
                //                     </span>
                //                 );
                //             })}
                //     </Typography>
                // </Form.Item>
            )
        );
    };

    const renderContent = (
        <div className="CardBody">
            <div className="SettingRadio" id="type">
                <label htmlFor="type" className="SettingLabel SpaceAlarm">
                    Type :
                </label>
                <div className="RadioGroups">
                    <label>
                        <input
                            type="radio"
                            value="3da"
                            checked={typeChecked === '3da'}
                            onChange={handleChange}
                            disabled
                        />
                        <span className="Lead">AR</span>
                    </label>
                    <label>
                        <input
                            type="radio"
                            value="procedure"
                            checked={typeChecked === 'procedure'}
                            onChange={handleChange}
                            disabled={guide_mode === 'VIEW'}
                        />
                        <span className="Lead">PROCEDURE</span>
                    </label>
                    <label>
                        <input
                            type="radio"
                            value="checklist"
                            checked={typeChecked === 'checklist'}
                            onChange={handleChange}
                            disabled={guide_mode === 'VIEW'}
                        />
                        <span className="Lead">CHECKLIST</span>
                    </label>
                </div>
            </div>
            <div className="SettingSelectBox">
                <label htmlFor="type" className="SettingLabel SpaceAlarm">
                    Privacy Level :
                </label>
                {selectItems.length !== 0 && (
                    <div className="SelectBox">
                        <SelectBaseFrame
                            title={privacyLevel.privacy_level}
                            width="11rem"
                            item={selectItems}
                            optionType={'privacy_level'}
                            activateOption={privacyLevel.privacy_level}
                            onClick={handlePrivacyLevelChange}
                        />
                        {(isGroupBtnVisible || guide_privacy_level === privacy_level.group) && (
                            <IconButton
                                onClick={onGroupModalOpen}
                                disabled={guide_mode === 'VIEW' && !is_modifying}
                                component="div"
                                size="small"
                            >
                                <MoreVert />
                            </IconButton>
                        )}
                    </div>
                )}
            </div>
            {renderGuideGroupList()}
        </div>
    );
    return (
        <>
            <GuideCard
                title="Settings"
                titleIcon={<Setting size={'18px'} />}
                borderColor="#fcdb30"
                content={renderContent}
            />

            <AssignGroupModal
                visible={isGroupModalVisible}
                onCancel={onGroupModalOpen}
                onGroupChange={null}
                handleGroupPath={handleGroupPath}
                item={guide_group.data}
                onFetchGroup={fetchGuideGroup}
                onResetGroup={resetGuideGroup}
                onChangeGroup={changeGuideGroup}
                modalType="guide"
            />
        </>
    );
}

export default Settings;
