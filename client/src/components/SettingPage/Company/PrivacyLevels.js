import * as React from 'react';
import Checkbox from '../../Common/SelectBox/Checkbox';
import SelectBaseFrame from '../../Common/SelectBox/BaseFrame';

const PrivacyLevels = props => {
    const { disabled, title, systemPrivacyLevels, privacyLevels, onPrivacyLevelChange } = props;

    const sendComboDataToParent = (optionType, id) => {
        const updatedLevels = privacyLevels.map(level=>{
            if(level.id === id) {
                return {...level, is_default_level:true};
            } else {
                return {...level, is_default_level:false};
            }
        })

        onPrivacyLevelChange(title.toLowerCase()+'_privacy_levels', updatedLevels);
    };

    const sendCheckDataToParent = (id) => {
        //현재 설정값에서 선택값이 있는지 확인
        const itemIndex = privacyLevels.findIndex(level=>level.id === id);
        let updatedLevels;

        if(itemIndex === -1) {
            //선택 처리
            updatedLevels = privacyLevels.concat(systemPrivacyLevels.filter(level=>level.id ===id));
        } else {
            //미선택 처리
            updatedLevels = privacyLevels.filter(level=>level.id !==id);
        }

        //만약 디폴트 레벨이 없다면 남은항목 디폴트 처리
        const defaultLevel = privacyLevels.filter(level=>level.is_default_level === true);
        if(defaultLevel.length === 0) {
            updatedLevels[0].is_default_level = true;
        }

        onPrivacyLevelChange(title.toLowerCase()+'_privacy_levels', updatedLevels);
    };

    const renderPrivacyLevel = () => {
        return (
            <> {
                systemPrivacyLevels.map(systemLevel=>(
                    <Checkbox
                        id={systemLevel.id}
                        key={systemLevel.id}
                        disabled={disabled}
                        checked={privacyLevels.filter(level=>level.id === systemLevel.id).length === 0 ? false : true}
                        onChange={()=>sendCheckDataToParent(systemLevel.id)}
                    >
                        {systemLevel.level}
                    </Checkbox>
                ))
            }
            </>
        )
    }

    const renderDefaultLevel = () => {
        //기존 설정값이 있는지 확인
        let selectedValue = privacyLevels.filter(level=>level.is_default_level === true);
        if(selectedValue.length === 0) {
            //시스템 디폴트 설정값 적용
            selectedValue = systemPrivacyLevels[0];
        } else {
            //기존 설정값 불러오기
            selectedValue = selectedValue[0];
        }

        return (
            <SelectBaseFrame
                disabled={disabled}
                title="Default Space Level"
                width="10rem"
                height="2.25rem"
                item={privacyLevels.map(level=>{return {type:level.id, name:level.privacy_level}})}
                icon={null}
                onClick={sendComboDataToParent}
                // optionType={title.toLowerCase()+'_privacy_levels'}
                activateOption={selectedValue.id}
            />
        )
    }

    return (
        <> 
            <label className='SettingSubTitle'>{title} Privacy Levels(*)</label>
            {renderPrivacyLevel()}
            <label className='SettingSubTitle'>Default {title} Privacy Level(*)</label>
            {renderDefaultLevel()}
        </>
    );
};

export default PrivacyLevels;
