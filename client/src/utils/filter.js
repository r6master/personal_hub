export const makePrivacyLevelItems = originalPrivacyLevels => {
    try {
        let refinedPrivacyLevels = [];
        let defaultPrivacyLevel;

        //사용가능한 privacy_level 목록 구성
        for (let level of originalPrivacyLevels) {
            const privacyLevel = {
                type: level.id,
                name: level.privacy_level.toLowerCase(),
                description: level.description,
            };

            refinedPrivacyLevels.push(privacyLevel);

            //디폴트 privacy_level 설정
            if (level.is_default_level) {
                defaultPrivacyLevel = { ...privacyLevel };
            }
        }

        if (!defaultPrivacyLevel) {
            //기본 privacy_level이 없으면 가장 마지막것을 기본으로 설정
            defaultPrivacyLevel = refinedPrivacyLevels[refinedPrivacyLevels.length - 1];
        }

        return {
            levels: refinedPrivacyLevels,
            defaultLevel: defaultPrivacyLevel,
        };
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const findPrivacyLevelByID = (privacyLevels, levelID) => {
    try {
        const matchedLevel = privacyLevels.filter(element => element.type === levelID);

        if (matchedLevel.length > 0) {
            return matchedLevel[0].name;
        } else {
            return null;
        }
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const createPrivacyLevelItem = rawPrivacyLevels => {
    //스페이스 필터에서 사용할 privacy level(모든 레벨)
    const privacyLevelSets = rawPrivacyLevels.map(element => {
        return {
            type: element.id,
            name: element.level.toLowerCase(),
            description: element.description,
        };
    });

    return privacyLevelSets;
};

export const createDateItem = () => {
    const dateLevelCombo = [
        { type: 'today', name: 'Today', filter: 'date' },
        { type: 'last_1_week', name: 'Last 1 Week', filter: 'date' },
        { type: 'last_6_month', name: 'Last 6 Month', filter: 'date' },
    ];

    return dateLevelCombo;
};

export const createGroupItem = (userAvailableGroup) => {
    let result = [];
    for (let element of userAvailableGroup) {
        result.push({
            type: element.id,
            name: element.path,
            filter: 'attribute',
        });
    }
    return result;
};


export const convertDateDurationToUTC = targetDuration => {
    // 현재 날짜와 시간을 나타내는 Date 객체 생성
    const now = new Date();
    let start = new Date();

    let dateGap;

    switch (targetDuration) {
        case 'today':
            dateGap = 1;
            break;
        case 'last_1_week':
            dateGap = 7;
            break;
        case 'last_6_month':
            dateGap = 180;
            break;
        default:
            dateGap = 30;
            break;
    }

    // 현재 날짜에서 특정일자 빼기
    start.setDate(start.getDate() - dateGap);

    return {
        start: start.toUTCString(),
        end: now.toUTCString(),
    }
};