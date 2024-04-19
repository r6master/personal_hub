import axios from 'axios';
import { checkTokenExpire, fetchToken } from '../utils/auth';
import { decrypt } from '../utils/cipher';

/*
    DB I/O 리턴
    - 성공: { success: true, 형태에 맞는 데이터 }
      * 복합 객체이면 이면 data
      * 단일 객체 또는 배열이면 타입에 맞는 이름
        ex) { success: true, data: request.data }
        ex) { success: true, spaces: request.data }
        ex) { success: true, spaceID: request.data }
    - 실패: { success: false, message: '실패 메시지' }

*/

const buildContentFormData = content => {
    // 폼데이터 구성
    let formData = new FormData();

    //파일 파트
    if (content.file) {
        formData.append('file', content.file);
    }
    if (content.thumbnail) {
        formData.append('thumbnail_file', content.thumbnail);
    }

    //필드 파트
    if (content.id) {
        formData.append('id', content.id);
    }
    formData.append('title', content.title);
    formData.append('description', content.description);
    formData.append('size', content.size);
    formData.append('type', content.type);
    formData.append('chapters', content.chapters);
    formData.append('privacy_level', content.privacy_level);
    formData.append('groups', content.groups);
    return formData;
};

const createQueryString = params => {
    let query = '';

    Object.keys(params).forEach(key => {
        if (params[key]) {
            if (query.length > 0) {
                query += '&';
            }
            query += `${key}=${params[key]}`;
        }
    });

    return query;
};

export const getSpaces = async param => {
    const request = await axios.get(
        `/api/spaces?${createQueryString(param)}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, data: result };
    } else {
        return { success: false, message };
    }
};

export const getSpaceGroups = async spaceID => {
    const request = await axios.get(
        `/api/space_groups?space_id=${spaceID}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        const groupIDs = result.groups.map(group => group.group_id);
        return { success: true, groupIDs };
    } else {
        return { success: false, message };
    }
};

export const createSpace = async space => {
    const request = await axios.post(
        '/api/space',
        {
            title: space.title,
            description: space.description,
            privacy_level: space.privacy_level,
            groups: space.groups,
        },
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;

    if (is_success) {
        return {
            success: true,
            spaceID: result,
            message,
        };
    } else {
        return { success: false, message };
    }
};

export const updateSpace = async space => {
    const request = await axios.put(
        '/api/space',
        {
            space_id: space.id,
            title: space.title,
            description: space.description,
            privacy_level: space.privacy_level,
            groups: space.groups,
        },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const quitSpace = async spaceID => {
    const request = await axios.put(
        `/api/space_quit`,
        { space_id: spaceID },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const getSpace = async spaceID => {
    const request = await axios.get(`/api/space?space_id=${spaceID}`, await checkTokenExpire());

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, space: { ...result.space_info, groups: result.groups } };
    } else {
        return { success: false, message };
    }
};

export const joinSpace = async spaceID => {
    const request = await axios.put(
        `/api/space_join`,
        { space_id: spaceID },
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, space: result };
    } else {
        return { success: false, message };
    }
};

export const exitSpace = async spaceID => {
    const request = await axios.put(
        `/api/space_exit`,
        {
            space_id: spaceID,
        },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    if (is_success) {
        return { success: true };
    } else {
        return { success: false, message };
    }
};

export const endSpace = async spaceID => {
    const request = await axios.put(
        `/api/space_join`,
        { space_id: spaceID },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    if (is_success) {
        return { success: true };
    } else {
        return { success: false, message };
    }
};

export const readNote = async notes => {
    const request = await axios.put(`/api/note_read`, notes, await checkTokenExpire());

    const { is_success, message } = request.data;
    if (is_success) {
        return { success: true };
    } else {
        return { success: false, message };
    }
};

export const getContents = async param => {
    const request = await axios.get(
        `/api/contents?${createQueryString(param)}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, data: result };
    } else {
        return { success: false, message };
    }
};

export const createContent = async (content, onUploadProgress) => {
    //컨텐트용 폼데이터 생성
    const formData = buildContentFormData(content);

    //업로드 요청
    const request = await axios.post('/api/resource', formData, {
        onUploadProgress: onUploadProgress,
        ...await checkTokenExpire()
    });

    const { is_success, result, message } = request.data;

    if (is_success) {
        return {
            success: true,
            contentID: result,
            message,
        };
    } else {
        return { success: false, message };
    }
};

export const updateContent = async content => {
    //컨텐트용 폼데이터 생성
    let formData = buildContentFormData(content);
    formData.append('is_edit_thumbnail', false);
    formData.append('is_edit_chapters', false);

    const request = await axios.put('/api/resource', formData, await checkTokenExpire());

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const createBundleContent = async content => {
    const request = await axios.post('/api/bundle_resource', content, await checkTokenExpire());

    const { is_success, result, message } = request.data;

    if (is_success) {
        return {
            success: true,
            contentID: result,
            message,
        };
    } else {
        return { success: false, message };
    }
};

export const openContent = async (spaceID, contentID) => {
    const request = await axios.put(
        '/api/open_content',
        {
            space_id: spaceID,
            content_id: contentID,
        },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const updateBundleContent = async data => {
    const request = await axios.put('/api/bundle_resource', data, await checkTokenExpire());

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const deleteContent = async contentID => {
    const request = await axios.delete('/api/resource', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: contentID },
    });

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const deleteBundleContent = async contentID => {
    const request = await axios.delete('/api/bundle_resource', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: contentID },
    });

    const { is_success, message } = request.data;
    return { success: is_success, message };
};

export const getContentGroups = async contentID => {
    const request = await axios.get(
        `/api/content_groups?content_id=${contentID}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        const groupIDs = result.groups.map(group => group.group_id);
        return { success: true, groupIDs };
    } else {
        return { success: false, message };
    }
};

export const deRetrieval = async (apiAddress, companyID, query) => {
    let companyIDParam = '';
    if(companyID) {
        companyIDParam = `&company_id=${companyID}`;
    }
    const request = await axios.get(`${apiAddress}?query=${query}${companyIDParam}`, await checkTokenExpire());

    const result = request.data;
    const status = request.status;
    if (status === 200 || status === 201) {
        return { success: true, data: result };
    } else {
        return { success: false };
    }
};

export const deRetrievalAli = async (userInfo, format, query) => {
    //api key 복호화
    const api_key = decrypt(userInfo.digital_expert.api_key);

    //헤더 구성
    const headers = {
        'Content-Type': 'application/json',
        'API-KEY': api_key,
        'OWN-USER-ID': userInfo.id,
    };

    const data = {
        query,
        llmModel: userInfo.digital_expert.model ?? 'gpt4_turbo',
        answerFormat: format,
    };

    const request = await axios.post(userInfo.digital_expert.api_address, data, {
        headers,
    });

    const result = request.data;
    const status = request.status;
    if (status === 200 || status === 201) {
        return { success: true, data: result.answer };
    } else {
        return { success: false };
    }
};

export const deAddDocument = async (apiAddress, companyID, path) => {
    let companyIDParam = '';
    if(companyID) {
        companyIDParam = `&company_id=${companyID}`;
    }
    const convertedPath = path.url.substring(0, path.url.lastIndexOf('/'));

    const request = await axios.put(`${apiAddress}?path=${convertedPath}${companyIDParam}`, await checkTokenExpire());

    const status = request.status;
    if (status === 200 || status === 201) {
        return { success: true };
    } else {
        return { success: false };
    }
};

export const deDeleteDocument = async (apiAddress, companyID, contentID) => {
    const request = await axios.delete(apiAddress, {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { company_id: companyID, content_id: contentID },
    });
    
    const status = request.status;
    if (status === 200 || status === 201) {
        return { success: true };
    } else {
        return { success: false };
    }
};

export const getManagerAssignableUsers = async (param) => {
    //param: companyID, limit, keyword
    const request = await axios.get(
        `/api/company_manager_assignable_users?${createQueryString(param)}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, users: result.users };
    } else {
        return { success: false, message };
    }
}

export const setManagers = async (userIDs) => {
    const request = await axios.put(
        '/api/company_manager_user',
        {user_ids: userIDs},
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    return { success: is_success, message };
}

export const removeManager = async (userIDs) => {
    const request = await axios.delete('/api/company_manager_user', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: {user_id: userIDs},
    });

    const { is_success, message } = request.data;
    return { success: is_success, message };
}

export const updateCompanyInfo = async (companyInfo) => {
    const request = await axios.put(
        '/api/company',
        companyInfo,
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    return { success: is_success, message };
}