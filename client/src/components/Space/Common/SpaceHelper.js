import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import GroupIcon from '../../Common/Icon/Group';
import { makePrivacyLevelItems } from '../../../utils/auth';

export function createDummySpace (availablePrivacyLevels) {
    //privacy level 콤보 데이터 생성
    const { defaultLevel } = makePrivacyLevelItems(availablePrivacyLevels);

    //더미 데이터 생성
    const dummy = {
        id: null,
        title: '',
        description: '',
        privacy_level: defaultLevel,
        groups: [],
    };

    return dummy;
};

export function spaceValidation (space) {
    let isVaild = true;
    let validMessage = '';

    try {
        if(space.title.length === 0) {
            isVaild = false;
            validMessage = '* Title is required';
        }
    
        if(!space.privacy_level) {
            isVaild = false;
            validMessage = '* Privacy level required';
        }
    
        if(space.privacy_level?.toUpperCase() === 'GROUP' && space.groups.length === 0) {
            isVaild = false;
            validMessage = '* Please assign at least one group';
        }
    } catch (error) {
        console.log(error.message);
        isVaild = false;
        validMessage = error.message;
    }

    return {
        isVaild,
        validMessage
    }
};

export function makeSpacePrivacyLevelIcon (privacyLevel) {
    switch (privacyLevel) {
        case 'PRIVATE':
            return <PrivateIcon color="#B8BEC5" size={16} />;
        case 'PUBLIC':
            return <PublicIcon color="#B8BEC5" size={16} />;
        case 'GROUP':
                return <GroupIcon color="#B8BEC5" size={16} />;
        default:
            return null;
    }
};