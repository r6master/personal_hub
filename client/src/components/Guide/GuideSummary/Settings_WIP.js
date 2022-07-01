import React from 'react';
import { useEffect } from 'react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Setting from '../../Common/Icon/Settings';
import GuideCard from './GuideCard';
import '../Style/Guide.css';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';
import { changeGuideInput, resetGuideGroup, setDefaultGuidePrivacyLevel } from '../../../actions';

function Settings(props) {
    const dispatch = useDispatch();

    const type = useSelector(state => state.guide.data.type);
    const guide_mode = useSelector(state => state.guide_mode);
    const privacy_level = useSelector(state => state.privacy_level);
    const guide_privacy_level = useSelector(state => state.guide.data.privacy_level);
    const user_comapny_id = useSelector(state => state.current_user.data.company_id);

    const [typeChecked, setTypeChecked] = useState('');
    const [privacyLevel, setPrivacyLevel] = useState({ privacy_level: null });
    const [selectItem, setSelectItem] = useState([]);

    useEffect(() => {
        if (privacy_level.public) {
            setSelectItem([
                { type: privacy_level.public, name: 'PUBLIC' },
                { type: privacy_level.company, name: 'COMPANY' },
                { type: privacy_level.group, name: 'GROUP' },
                { type: privacy_level.private, name: 'PRIVATE' },
            ]);
        }

        if (privacy_level.public !== '') {
            dispatch(setDefaultGuidePrivacyLevel(getDefaultPrivacyLevel()));
        }
    }, [privacy_level.public]);

    useEffect(() => {
        setTypeChecked(type);
    }, [type]);

    useEffect(() => {
        console.log(privacyLevel);
    }, [privacyLevel]);
    useEffect(() => {
        console.log(guide_privacy_level);
        setPrivacyLevel({ privacy_level: getDefaultPrivacyLevel() });
    }, [guide_privacy_level]);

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
        setTypeChecked(e.target.value);
    };

    const handlePrivacyLevelChange = (optionType, value) => {
        resetGuideGroup();
        if (value === privacy_level.group) {
        } else {
        }
        setPrivacyLevel({
            [optionType]: value,
        });
        dispatch(changeGuideInput(value, 'privacy_level'));
        console.log(value);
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
                {selectItem.length !== 0 && (
                    <SelectBaseFrame
                        title={privacyLevel.privacy_level}
                        width="11rem"
                        item={selectItem}
                        optionType={'privacy_level'}
                        activateOption={privacyLevel.privacy_level}
                        onClick={handlePrivacyLevelChange}
                    />
                )}
            </div>
        </div>
    );
    return (
        <GuideCard
            title="Settings"
            titleIcon={<Setting size={'18px'} />}
            borderColor="#fcdb30"
            content={renderContent}
        />
    );
}

export default Settings;
