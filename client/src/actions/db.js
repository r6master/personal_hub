import axios from 'axios';
import { checkTokenExpire, fetchToken, extractMenuStructure } from '../utils/auth';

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

export const getSpaces = async (param) => {
    const request = await axios.get(
        `/api/spaces?privacy_level=${param.privacy_level}&company_name=${param.company_name}&content_type=${param.content_type}&keyword=${param.keyword}&creator_name=${param.creator_name}&is_invited=${param.is_invited}&duration=${param.duration}&sort_key=${param.sort_key}&sort_order=${param.sort_order}&page=${param.page}&limit=${param.limit}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, data: result }
    } else {
        return { success: false, message }
    }
}

export const getSpaceGroups = async (spaceID) => {
    const request = await axios.get(
        `/api/space_groups?space_id=${spaceID}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        const groupIDs = result.groups.map(group=>group.group_id);
        return { success: true, groupIDs }
    } else {
        return { success: false, message }
    }
}

export const createSpace = async (space) => {
    const request = await axios.post(
        '/api/space',
        {
            title: space.title,
            description: space.description,
            privacy_level: space.privacy_level,
            groups: space.groups
        },
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;

    if (is_success) {
        return { 
            success: true,
            spaceID: result,
            message 
        }
    } else {
        return { success: false, message }
    }
}

export const updateSpace = async (space) => {
    const request = await axios.put(
        '/api/space',
        {
            space_id: space.id,
            title: space.title,
            description: space.description,
            privacy_level: space.privacy_level,
            groups: space.groups
        },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    return { success: is_success, message }
}

export const getSpace = async (spaceID) => {
    const request = await axios.get(
        `/api/space?space_id=${spaceID}`,
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, space: {...result.space_info, groups: result.groups} }
    } else {
        return { success: false, message }
    }
}


export const joinSpace = async (spaceID) => {
    const request = await axios.put(
        `/api/space_join`,
        { space_id: spaceID},
        await checkTokenExpire(),
    );

    const { is_success, result, message } = request.data;
    if (is_success) {
        return { success: true, space: result }
    } else {
        return { success: false, message }
    }
}

export const exitSpace = async (spaceID) => {
    const request = await axios.put(
        `/api/space_exit`,
        {
            space_id: spaceID,
        },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    if (is_success) {
        return { success: true }
    } else {
        return { success: false, message }
    }
}

export const endSpace = async (spaceID) => {
    const request = await axios.put(
        `/api/space_join`,
        { space_id: spaceID},
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    if (is_success) {
        return { success: true }
    } else {
        return { success: false, message }
    }
}

export const readNote = async (notes) => {
    const request = await axios.put(
        `/api/note_read`,
        { notes },
        await checkTokenExpire(),
    );

    const { is_success, message } = request.data;
    if (is_success) {
        return { success: true}
    } else {
        return { success: false, message }
    }
}