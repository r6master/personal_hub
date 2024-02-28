import { makePrivacyLevelItems } from '../../../utils/filter';

export function createDummySpace (availablePrivacyLevels, creator) {
    //privacy level 콤보 데이터 생성
    const { defaultLevel } = makePrivacyLevelItems(availablePrivacyLevels);

    //더미 데이터 생성
    const dummy = {
        id: null,
        title: '',
        description: '',
        privacy_level: defaultLevel,
        groups: [],
        creator: {
            creator_id: creator.id,
            first_name: creator.first_name,
            last_name: creator.last_name,
            thumbnail_url: creator.thumbnail_url,
        },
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
        }else if(!space.privacy_level) {
            isVaild = false;
            validMessage = '* Privacy level required';
        }else if(space.privacy_level?.toUpperCase() === 'GROUP' && space.groups.length === 0) {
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