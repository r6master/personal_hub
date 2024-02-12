import { makePrivacyLevelItems } from '../../../utils/filter';

export function createDummyContent (availablePrivacyLevels, creator, type) {
    //privacy level 콤보 데이터 생성
    const { defaultLevel } = makePrivacyLevelItems(availablePrivacyLevels);

    //더미 데이터 생성
    const dummy = {
        id: null,
        type: type ?? '',
        title: '',
        description: '',
        privacy_level: defaultLevel,
        groups: [],
        creator_id: creator.id,
        first_name: creator.first_name,
        last_name: creator.last_name,
    };

    return dummy;
};

export function contentValidation (content) {
    let isVaild = true;
    let validMessage = '';

    try {
        if(content.title.length === 0) {
            isVaild = false;
            validMessage = '* Title is required';
        }
    
        if(!content.privacy_level) {
            isVaild = false;
            validMessage = '* Privacy level required';
        }
    
        if(content.privacy_level?.toUpperCase() === 'GROUP' && content.groups.length === 0) {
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