export const findUserCustomSetting = (userCustoms, target, type, value) => {
    //FIXME 이부분은 결국 회사 셋팅이므로 회사 설정 부분으로 넘어가야함
    const result = userCustoms[target].filter(
        setting =>
            (
                setting[type].toLowerCase() === value.toLowerCase()
            )
    );

    if(result.length > 0) {
        return result[0];
    } else {
        return null;
    }
};

export const findCustomSetting = (companyCustoms, target, type, field) => {
    let result = [];

    if(field) {
        //특정 필드가 있는지 검색하는 경우
        result = companyCustoms.filter(
            setting =>
                (
                    setting.target_name.toLowerCase() === target.toLowerCase() && 
                    setting.type.toLowerCase() === type.toLowerCase() && 
                    setting.field_name.toLowerCase() === field.toLowerCase() && 
                    setting.is_use === true)
        );
    } else {
        //특정 타입으로만 검색하는 경우
        result = companyCustoms.filter(
            setting =>
                (
                    setting.target_name.toLowerCase() === target.toLowerCase() && 
                    setting.type.toLowerCase() === type.toLowerCase())
        );
    }
    
    return result;    
};

export const findAlternativeName = (customSettings, target, type, field) => {
    const result = customSettings.filter(
        setting =>
            (
                setting.target_name.toLowerCase() === target.toLowerCase() && 
                setting.type.toLowerCase() === type.toLowerCase() && 
                setting.field_name.toLowerCase() === field.toLowerCase()
            )
    );

    if(result.length > 0) {
        return result.alternative_field_name ?? null;
    } else {
        return null;
    }
};

export const extractRequiredTableColumns = (totalColumns, selectedColumns) => {
    let result = [];

    totalColumns.forEach(column => {
        // 전체 컬럼 중 필요한 컬럼만 추출
        if(selectedColumns.indexOf(column) !== -1) {
            result.push(column);
        }    
    });

    return result;
}

export const applyCustomTableColumns = (totalColumns, defaultColumns, customAddedColumns, customRemovedColumns) => {
    let result = [];

    //기본 컬럼에서 풀필요한 컬럼 제거 및 필요한 컬럼 추가
    totalColumns.forEach(column => {
        let isUse = false;
        if(customAddedColumns.indexOf(column) !== -1) {
            isUse = true
        } else if(defaultColumns.indexOf(column) !== -1 && customRemovedColumns.indexOf(column) === -1) {
            isUse = true;
        }

        if(isUse) {
            result.push(column);
        }
    });

    return result;
};

export const extractStyleFromColumnSettings = (columnSettings) => {
    const {name, label, ...rest} = columnSettings;
    return rest;
}