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
    const result = companyCustoms.filter(
        setting =>
            (
                setting.target_name.toLowerCase() === target.toLowerCase() && 
                setting.type.toLowerCase() === type.toLowerCase() && 
                setting.field_name.toLowerCase() === field.toLowerCase() && 
                setting.is_use === true)
    );

    if(result.length > 0) {
        return result[0];
    } else {
        return null;
    }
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